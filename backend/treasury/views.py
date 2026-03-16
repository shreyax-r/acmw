from django.shortcuts import get_object_or_404
from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.http import FileResponse
from rest_framework.parsers import MultiPartParser, FormParser
from .models import Transaction, Receipt, WithdrawalForm, EditHistory
from .serializers import (
    TransactionSerializer,
    ReceiptSerializer,
    WithdrawalFormSerializer,
    EditHistorySerializer,
)
from rest_framework.permissions import BasePermission


# ---------- Custom Permissions ----------
class IsTreasuryAdmin(BasePermission):
    """
    Allows access only to treasury admins (staff users).
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_staff


# ---------- Transaction ----------
class TransactionViewSet(viewsets.ModelViewSet):
    queryset = Transaction.objects.all().order_by('-created_at')
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]


# ---------- Receipt ----------
class ReceiptViewSet(viewsets.ModelViewSet):
    queryset = Receipt.objects.all().order_by('-generated_at')
    serializer_class = ReceiptSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        receipt = get_object_or_404(Receipt, pk=pk)
        return FileResponse(
            receipt.pdf_file.open(),
            as_attachment=True,
            filename=f"receipt_{receipt.transaction.id}.pdf"
        )


# ---------- Withdrawal Form ----------
class WithdrawalFormViewSet(viewsets.ModelViewSet):
    queryset = WithdrawalForm.objects.all().order_by('-generated_at')
    serializer_class = WithdrawalFormSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        withdrawal = get_object_or_404(WithdrawalForm, pk=pk)
        return FileResponse(
            withdrawal.pdf_file.open(),
            as_attachment=True,
            filename=f"withdrawal_{withdrawal.transaction.id}.pdf"
        )


# ---------- Edit History ----------
class EditHistoryViewSet(viewsets.ModelViewSet):
    queryset = EditHistory.objects.all().order_by('-edited_at')
    serializer_class = EditHistorySerializer
    permission_classes = [permissions.IsAuthenticated]
