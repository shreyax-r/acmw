from rest_framework import viewsets, filters, status
from rest_framework.response import Response
from .models import Member, MemberActivity, MembershipDues
from .serializers import MemberSerializer, MemberActivitySerializer, MembershipDuesSerializer


# ---------------------------
# MEMBER VIEWSET
# ---------------------------
class MemberViewSet(viewsets.ModelViewSet):
    queryset = Member.objects.filter(is_active=True)
    serializer_class = MemberSerializer

    filter_backends = [filters.SearchFilter, filters.OrderingFilter, filters.DjangoFilterBackend]
    search_fields = ["user__username", "user__email", "student_id", "phone"]
    ordering_fields = ["join_date", "created_at"]
    filterset_fields = ["status", "membership_type", "join_date"]

    # Override destroy for soft delete
    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_active = False
        instance.save()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ---------------------------
# MEMBER ACTIVITY VIEWSET
# ---------------------------
class MemberActivityViewSet(viewsets.ModelViewSet):
    queryset = MemberActivity.objects.all()
    serializer_class = MemberActivitySerializer

    filter_backends = [filters.SearchFilter, filters.OrderingFilter, filters.DjangoFilterBackend]
    search_fields = ["member__student_id", "member__user__username", "description"]
    ordering_fields = ["date"]
    filterset_fields = ["member", "activity_type", "date"]


# ---------------------------
# MEMBERSHIP DUES VIEWSET
# ---------------------------
class MembershipDuesViewSet(viewsets.ModelViewSet):
    queryset = MembershipDues.objects.all()
    serializer_class = MembershipDuesSerializer

    filter_backends = [filters.SearchFilter, filters.OrderingFilter, filters.DjangoFilterBackend]
    search_fields = ["member__student_id", "member__user__username", "notes"]
    ordering_fields = ["due_date", "amount"]
    filterset_fields = ["member", "status", "due_d_]()_
