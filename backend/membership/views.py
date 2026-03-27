from rest_framework import viewsets, filters, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend

import pandas as pd

from .models import Member, MemberActivity, MembershipDues
from .serializers import (
    MemberSerializer,
    MemberActivitySerializer,
    MembershipDuesSerializer
)


# ---------------------------
# MEMBER VIEWSET
# ---------------------------
class MemberViewSet(viewsets.ModelViewSet):
    queryset = Member.objects.filter(is_active=True)
    serializer_class = MemberSerializer

    filter_backends = [filters.SearchFilter, filters.OrderingFilter, DjangoFilterBackend]
    search_fields = ["user__username", "user__email", "student_id", "phone"]
    ordering_fields = ["join_date", "created_at"]
    filterset_fields = ["status", "membership_type", "join_date"]

    # Soft delete
    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_active = False
        instance.save()
        return Response(status=status.HTTP_204_NO_CONTENT)

    # ---------------------------
    # BULK UPLOAD (EXCEL)
    # ---------------------------
    @action(detail=False, methods=["post"], url_path="bulk-upload")
    def bulk_upload(self, request):
        file = request.FILES.get("file")

        if not file:
            return Response({"error": "No file uploaded"}, status=400)

        try:
            df = pd.read_excel(file)

            created_count = 0
            errors = []

            for index, row in df.iterrows():
                try:
                    data = {
                        "student_id": row.get("student_id"),
                        "phone": row.get("phone"),
                        "membership_type": row.get("membership_type"),
                        "status": row.get("status"),
                        "join_date": str(row.get("join_date", "")).strip(),
                    }

                    serializer = MemberSerializer(data=data)

                    if serializer.is_valid():
                        serializer.save()
                        created_count += 1
                    else:
                        errors.append({
                            "row": index,
                            "error": serializer.errors
                        })

                except Exception as e:
                    errors.append({
                        "row": index,
                        "error": str(e)
                    })

            return Response({
                "message": "Bulk upload completed",
                "created": created_count,
                "errors": errors
            })

        except Exception as e:
            return Response({"error": str(e)}, status=400)


# ---------------------------
# MEMBER ACTIVITY VIEWSET
# ---------------------------
class MemberActivityViewSet(viewsets.ModelViewSet):
    queryset = MemberActivity.objects.all()
    serializer_class = MemberActivitySerializer

    filter_backends = [filters.SearchFilter, filters.OrderingFilter, DjangoFilterBackend]
    search_fields = ["member__student_id", "member__user__username", "description"]
    ordering_fields = ["date"]
    filterset_fields = ["member", "activity_type", "date"]


# ---------------------------
# MEMBERSHIP DUES VIEWSET
# ---------------------------
class MembershipDuesViewSet(viewsets.ModelViewSet):
    queryset = MembershipDues.objects.all()
    serializer_class = MembershipDuesSerializer

    filter_backends = [filters.SearchFilter, filters.OrderingFilter, DjangoFilterBackend]
    search_fields = ["member__student_id", "member__user__username", "notes"]
    ordering_fields = ["due_date", "amount"]
    filterset_fields = ["member", "status", "due_date"]