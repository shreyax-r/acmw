from rest_framework import serializers
from .models import Transaction, Receipt, WithdrawalForm, EditHistory

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = '__all__'

    def validate_status(self, value):
        user = self.context['request'].user
        if value in ['APPROVED', 'REJECTED'] and not user.is_staff:
            raise serializers.ValidationError("Only admins can approve/reject transactions.")
        return value


class ReceiptSerializer(serializers.ModelSerializer):
    class Meta:
        model = Receipt
        fields = '__all__'


class WithdrawalFormSerializer(serializers.ModelSerializer):
    class Meta:
        model = WithdrawalForm
        fields = '__all__'


class EditHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = EditHistory
        fields = '__all__'