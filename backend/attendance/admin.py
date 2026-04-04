from django.db import models
from django.contrib.auth.models import User
from django.utils.timezone import now


class Transaction(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
    ]
    
    TRANSACTION_TYPE_CHOICES = [
        ('CREDIT', 'Credit'),
        ('DEBIT', 'Debit'),
    ]
    
    # Basic fields
    student_name = models.CharField(max_length=255, blank=True, null=True)  # Add this
    student_id = models.CharField(max_length=100, blank=True, null=True)    # Add this
    
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='PENDING')
    transaction_type = models.CharField(max_length=10, choices=TRANSACTION_TYPE_CHOICES)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    purpose = models.CharField(max_length=255)
    event = models.CharField(max_length=255, blank=True, null=True)
    payer = models.CharField(max_length=255, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    
    # Tracking
    created_at = models.DateTimeField(default=now)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='created_transactions')
    last_edited_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='treasury_edits')
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name='transactions')
    
    def __str__(self):
        return f"TXN-{self.id} - {self.amount} - {self.status}"


class Receipt(models.Model):
    transaction = models.OneToOneField(Transaction, on_delete=models.CASCADE, related_name='receipt')
    receipt_file = models.FileField(upload_to='receipts/', blank=True, null=True)
    generated_at = models.DateTimeField(default=now)
    last_modified = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Receipt for TXN-{self.transaction.id}"


class WithdrawalForm(models.Model):
    transaction = models.OneToOneField(Transaction, on_delete=models.CASCADE, related_name='withdrawal_form')
    withdrawal_file = models.FileField(upload_to='withdrawals/', blank=True, null=True)
    generated_at = models.DateTimeField(default=now)
    last_modified = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Withdrawal for TXN-{self.transaction.id}"


class EditHistory(models.Model):
    transaction = models.ForeignKey(Transaction, on_delete=models.CASCADE, related_name='edit_history')
    edited_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    edited_at = models.DateTimeField(default=now)
    field_changed = models.CharField(max_length=100)
    old_value = models.TextField(blank=True, null=True)
    new_value = models.TextField(blank=True, null=True)
    
    def __str__(self):
        return f"Edit on TXN-{self.transaction.id} - {self.field_changed}"