from rest_framework import viewsets, status, filters
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Member, MemberActivity, MembershipDues
from .serializers import MemberSerializer, MemberActivitySerializer, MembershipDuesSerializer
# ---------------------------
# MEMBER VIEWSET
# ---------------------------
class MemberViewSet(viewsets.ModelViewSet):
    queryset = Member.objects.filter(is_active=True)
    serializer_class = MemberSerializer

    filter_backends = [SearchFilter, OrderingFilter, DjangoFilterBackend]
    search_fields = ["name", "email", "student_id", "phone"]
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

    filter_backends = [SearchFilter, OrderingFilter, DjangoFilterBackend]
    search_fields = ["member__student_id", "member__name", "member__email", "description"]
    ordering_fields = ["date"]
    filterset_fields = ["member", "activity_type", "date"]


# ---------------------------
# MEMBERSHIP DUES VIEWSET
# ---------------------------
class MembershipDuesViewSet(viewsets.ModelViewSet):
    queryset = MembershipDues.objects.all()
    serializer_class = MembershipDuesSerializer

    filter_backends = [SearchFilter, OrderingFilter, DjangoFilterBackend]
    search_fields = ["member__student_id", "member__name", "member__email", "notes"]
    ordering_fields = ["due_date", "amount"]
    filterset_fields = ["member", "status", "due_date"]