from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TransactionViewSet, ReceiptViewSet, WithdrawalFormViewSet, EditHistoryViewSet

router = DefaultRouter()
router.register(r'transactions', TransactionViewSet)
router.register(r'receipts', ReceiptViewSet)
router.register(r'withdrawals', WithdrawalFormViewSet)
router.register(r'edits', EditHistoryViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
