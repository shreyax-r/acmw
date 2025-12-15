from django.shortcuts import get_object_or_404
from django.http import FileResponse
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import BasePermission
from rest_framework.parsers import MultiPartParser, FormParser
from django.utils.timezone import now
from io import BytesIO
from reportlab.pdfgen import canvas
from django.core.files.base import ContentFile

from .models import Transaction, Receipt, WithdrawalForm, EditHistory
from .serializers import (
    TransactionSerializer,
    ReceiptSerializer,
    WithdrawalFormSerializer,
    EditHistorySerializer,
)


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

    @action(detail=True, methods=['get'])
    def download_receipt(self, request, pk=None):
        transaction = get_object_or_404(Transaction, pk=pk)
        receipt = transaction.receipt
        return FileResponse(
            receipt.pdf_file.open(),
            as_attachment=True,
            filename=f"receipt_{transaction.id}.pdf"
        )

    @action(detail=True, methods=['get'])
    def download_withdrawal(self, request, pk=None):
        transaction = get_object_or_404(Transaction, pk=pk)
        withdrawal = transaction.withdrawal_form
        return FileResponse(
            withdrawal.pdf_file.open(),
            as_attachment=True,
            filename=f"withdrawal_{transaction.id}.pdf"
        )

    @action(detail=True, methods=['post'])
    def regenerate_receipt(self, request, pk=None):
        transaction = get_object_or_404(Transaction, pk=pk)
        receipt = transaction.receipt
        if receipt.pdf_file:
            receipt.pdf_file.delete(save=False)

        buffer = BytesIO()
        p = canvas.Canvas(buffer)
        p.drawString(100, 800, f"Receipt for Transaction #{transaction.id}")
        p.drawString(100, 780, f"Description: {transaction.description}")
        p.drawString(100, 760, f"Amount: {transaction.amount}")
        p.drawString(100, 740, f"Date: {now().strftime('%Y-%m-%d %H:%M')}")
        p.showPage()
        p.save()
        buffer.seek(0)

        receipt.pdf_file.save(f"receipt_{transaction.id}.pdf", ContentFile(buffer.read()), save=True)
        return Response({"status": "receipt regenerated"}, status=status.HTTP_200_OK)


# ---------- Receipt ----------
class ReceiptViewSet(viewsets.ModelViewSet):
    queryset = Receipt.objects.all().order_by('-generated_at')
    serializer_class = ReceiptSerializer
    permission_classes = [permissions.IsAuthenticated, IsTreasuryAdmin]
    parser_classes = (MultiPartParser, FormParser)

    def create(self, request, *args, **kwargs):
        if not request.FILES.get('pdf_file'):
            return Response({"error": "PDF file is required"}, status=400)
        return super().create(request, *args, **kwargs)

    @action(detail=True, methods=['post'])
    def upload(self, request, pk=None):
        receipt = self.get_object()
        file = request.FILES.get('pdf_file')

        if not file:
            return Response({"error": "No file provided"}, status=400)

        receipt.pdf_file = file
        receipt.save()

        return Response({"message": "Receipt uploaded successfully"})

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        receipt = get_object_or_404(Receipt, pk=pk)

        if not receipt.pdf_file:
            return Response({"error": "No file found"}, status=404)

        return FileResponse(
            receipt.pdf_file.open(),
            as_attachment=True,
            filename=f"receipt_{receipt.transaction.id}.pdf"
        )


# ---------- Withdrawal Form ----------
class WithdrawalFormViewSet(viewsets.ModelViewSet):
    queryset = WithdrawalForm.objects.all().order_by('-generated_at')
    serializer_class = WithdrawalFormSerializer
    permission_classes = [permissions.IsAuthenticated, IsTreasuryAdmin]
    parser_classes = (MultiPartParser, FormParser)

    def create(self, request, *args, **kwargs):
        if not request.FILES.get('pdf_file'):
            return Response({"error": "PDF file is required"}, status=400)
        return super().create(request, *args, **kwargs)

    @action(detail=True, methods=['post'])
    def upload(self, request, pk=None):
        withdrawal = self.get_object()
        file = request.FILES.get('pdf_file')

        if not file:
            return Response({"error": "No file provided"}, status=400)

        withdrawal.pdf_file = file
        withdrawal.save()

        return Response({"message": "Withdrawal form uploaded successfully"})

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        withdrawal = get_object_or_404(WithdrawalForm, pk=pk)

        if not withdrawal.pdf_file:
            return Response({"error": "No file found"}, status=404)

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