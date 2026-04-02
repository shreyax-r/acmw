from rest_framework import serializers
from .models import Transaction, Receipt, WithdrawalForm, EditHistory


class TransactionSerializer(serializers.ModelSerializer):
    # These are now real model fields - no longer write_only, so they round-trip correctly
    class Meta:
        model = Transaction
        fields = [
            'id',
            'student_name',
            'student_id',
            'transaction_type',
            'amount',
            'purpose',
            'description',
            'event',
            'payer',
            'notes',
            'status',
            'approved',
            'created_at',
            'updated_at',
            'user',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'user', 'approved']

    def validate_status(self, value):
        user = self.context['request'].user
        if value in ['APPROVED', 'REJECTED'] and not user.is_staff:
            raise serializers.ValidationError("Only admins can approve/reject transactions.")
        return value

    def create(self, validated_data):
        # Keep 'purpose' in sync with 'description' for legacy compatibility
        purpose = validated_data.get('purpose', '')
        validated_data.setdefault('description', purpose)

        request = self.context.get('request')
        if request and request.user.is_authenticated:
            validated_data['user'] = request.user

        return super().create(validated_data)

    def update(self, instance, validated_data):
        # Keep purpose/description in sync
        if 'purpose' in validated_data:
            validated_data.setdefault('description', validated_data['purpose'])

        # Allow caller to stamp who edited (used by signal)
        instance.last_edited_by = self.context['request'].user
        return super().update(instance, validated_data)


class ReceiptSerializer(serializers.ModelSerializer):
    class Meta:
        model = Receipt
        fields = '__all__'
        extra_kwargs = {'receipt_file': {'required': False}}

class WithdrawalFormSerializer(serializers.ModelSerializer):
    class Meta:
        model = WithdrawalForm
        fields = '__all__'


class EditHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = EditHistory
        fields = '__all__'