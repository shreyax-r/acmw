from django.http import FileResponse
from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status

from .models import Transaction, Receipt, WithdrawalForm, EditHistory
from .serializers import (
    TransactionSerializer,
    ReceiptSerializer,
    WithdrawalFormSerializer,
    EditHistorySerializer,
)


class TransactionViewSet(viewsets.ModelViewSet):
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Transaction.objects.all().order_by('-created_at')
        return Transaction.objects.filter(user=user).order_by('-created_at')

    def partial_update(self, request, *args, **kwargs):
        """
        Handles PATCH. Supports two extra flags:
          - delete_receipt: true    → clears receipt file (keeps Receipt row so
                                      frontend can immediately show upload button)
          - delete_withdrawal: true → clears withdrawal file (same logic)

        Returns _receipt and _withdrawal in the response body so the frontend
        can sync both lists in one round-trip.
        """
        tx = self.get_object()

        if request.data.get("delete_receipt"):
            if hasattr(tx, "receipt") and tx.receipt.receipt_file:
                tx.receipt.receipt_file.delete(save=True)

        if request.data.get("delete_withdrawal"):
            if hasattr(tx, "withdrawal_form") and tx.withdrawal_form.withdrawal_file:
                tx.withdrawal_form.withdrawal_file.delete(save=True)

        response = super().partial_update(request, *args, **kwargs)

        # Re-fetch so serializers see the post-save state
        receipt = getattr(tx, "receipt", None)
        withdrawal = getattr(tx, "withdrawal_form", None)
        if receipt:
            receipt.refresh_from_db()
        if withdrawal:
            withdrawal.refresh_from_db()

        response.data["_receipt"] = ReceiptSerializer(receipt).data if receipt else None
        response.data["_withdrawal"] = WithdrawalFormSerializer(withdrawal).data if withdrawal else None

        return response


class ReceiptViewSet(viewsets.ModelViewSet):
    queryset = Receipt.objects.all()
    serializer_class = ReceiptSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=True, methods=['get'], url_path='download')
    def download(self, request, pk=None):
        receipt = self.get_object()
        if not receipt.receipt_file:
            return Response(
                {'detail': 'No file available for this receipt.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        return FileResponse(
            receipt.receipt_file.open('rb'),
            as_attachment=True,
            filename=f"receipt_{receipt.transaction_id}.pdf",
        )


class WithdrawalFormViewSet(viewsets.ModelViewSet):
    queryset = WithdrawalForm.objects.all()
    serializer_class = WithdrawalFormSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=True, methods=['get'], url_path='download')
    def download(self, request, pk=None):
        withdrawal = self.get_object()
        if not withdrawal.withdrawal_file:
            return Response(
                {'detail': 'No file available for this withdrawal form.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        return FileResponse(
            withdrawal.withdrawal_file.open('rb'),
            as_attachment=True,
            filename=f"withdrawal_{withdrawal.transaction_id}.pdf",
        )


class EditHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = EditHistorySerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        qs = EditHistory.objects.all().order_by('-edited_at')
        tx_id = self.request.query_params.get('transaction')
        if tx_id:
            qs = qs.filter(transaction_id=tx_id)
        return qs