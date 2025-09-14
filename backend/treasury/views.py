from django.shortcuts import get_object_or_404
from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.http import FileResponse
from .models import Transaction, Receipt, WithdrawalForm, EditHistory
from .serializers import (
    TransactionSerializer,
    ReceiptSerializer,
    WithdrawalFormSerializer,
    EditHistorySerializer,
)
from .signals import create_receipt_and_withdrawal  

class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if view.action in ['update', 'partial_update']:
            return request.user.is_staff
        return True

class TransactionViewSet(viewsets.ModelViewSet):
    queryset = Transaction.objects.all().order_by('-created_at')
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminOrReadOnly]

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def regenerate_receipt(self, request, pk=None):
        transaction = self.get_object()
        if hasattr(transaction, 'receipt'):
            transaction.receipt.pdf_file.delete(save=False)
        create_receipt_and_withdrawal(Transaction, transaction, created=False)
        return Response({'status': 'receipt regenerated'})

class ReceiptViewSet(viewsets.ModelViewSet):
    queryset = Receipt.objects.all().order_by('-generated_at')
    serializer_class = ReceiptSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        receipt = get_object_or_404(Receipt, pk=pk)
        return FileResponse(receipt.pdf_file.open(), as_attachment=True, filename=f"receipt_{receipt.transaction.id}.pdf")

class WithdrawalFormViewSet(viewsets.ModelViewSet):
    queryset = WithdrawalForm.objects.all().order_by('-generated_at')
    serializer_class = WithdrawalFormSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        withdrawal = get_object_or_404(WithdrawalForm, pk=pk)
        return FileResponse(withdrawal.pdf_file.open(), as_attachment=True, filename=f"withdrawal_{withdrawal.transaction.id}.pdf")

class EditHistoryViewSet(viewsets.ModelViewSet):
    queryset = EditHistory.objects.all().order_by('-edited_at')
    serializer_class = EditHistorySerializer
    permission_classes = [permissions.IsAuthenticated]
