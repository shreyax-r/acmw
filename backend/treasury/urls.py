from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TransactionViewSet, ReceiptViewSet, WithdrawalFormViewSet, EditHistoryViewSet

router = DefaultRouter()
router.register(r'transactions', TransactionViewSet, basename='transaction')
router.register(r'receipts', ReceiptViewSet, basename='receipt')
router.register(r'withdrawals', WithdrawalFormViewSet,basename='withdrawal')
router.register(r'edits', EditHistoryViewSet,basename='edithistory')

urlpatterns = [
    path('', include(router.urls)),
]