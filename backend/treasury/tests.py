from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from django.urls import reverse
from .models import Transaction, Receipt, WithdrawalForm, EditHistory

class TreasuryAppTests(TestCase):
    def setUp(self):
        # Create users
        self.admin = User.objects.create_superuser(username='admin', email='admin@test.com', password='adminpass')
        self.user = User.objects.create_user(username='user', email='user@test.com', password='userpass')
        
        # API client with forced admin authentication
        self.client = APIClient()
        self.client.force_authenticate(user=self.admin)

    def test_admin_approves_transaction(self):
        txn = Transaction.objects.create(user=self.user, amount=100, description="Test")
        url = reverse('transaction-detail', args=[txn.id])
        response = self.client.patch(url, {'approved': True}, format='json')
        self.assertEqual(response.status_code, 200)
        txn.refresh_from_db()
        self.assertTrue(txn.approved)

    def test_edit_history_created(self):
        txn = Transaction.objects.create(user=self.user, amount=100, description="Old Desc")
        txn.last_edited_by = self.admin
        url = reverse('transaction-detail', args=[txn.id])
        response = self.client.patch(url, {'description': 'New Desc'}, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(EditHistory.objects.filter(transaction=txn).exists())

    def test_receipt_and_withdrawal_created(self):
        txn = Transaction.objects.create(user=self.user, amount=100, description="Test")
        txn.refresh_from_db()
        self.assertTrue(hasattr(txn, 'receipt') and txn.receipt.receipt_file)
        self.assertTrue(hasattr(txn, 'withdrawal_form') and txn.withdrawal_form.withdrawal_file)

    def test_receipt_download(self):
        txn = Transaction.objects.create(user=self.user, amount=100, description="Test")
        url = reverse('transaction-download-receipt', args=[txn.id])
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        # account for quotes around filename
        self.assertIn(f'filename="receipt_{txn.id}.pdf"', response['Content-Disposition'])

    def test_withdrawal_download(self):
        txn = Transaction.objects.create(user=self.user, amount=100, description="Test")
        url = reverse('transaction-download-withdrawal', args=[txn.id])
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        # account for quotes around filename
        self.assertIn(f'filename="withdrawal_{txn.id}.pdf"', response['Content-Disposition'])

    def test_regenerate_receipt_admin(self):
        txn = Transaction.objects.create(user=self.user, amount=100, description="Test")
        url = reverse('transaction-regenerate-receipt', args=[txn.id])
        response = self.client.post(url)
        self.assertEqual(response.status_code, 200)
        txn.refresh_from_db()
        self.assertTrue(txn.receipt.receipt_file)

    def test_transaction_deletion_cascades(self):
        txn = Transaction.objects.create(user=self.user, amount=100, description="Test")
        receipt_id = txn.receipt.id
        withdrawal_id = txn.withdrawal_form.id
        txn.delete()
        self.assertFalse(Receipt.objects.filter(id=receipt_id).exists())
        self.assertFalse(WithdrawalForm.objects.filter(id=withdrawal_id).exists())
