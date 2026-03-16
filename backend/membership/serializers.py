from rest_framework import serializers
from .models import Member, MemberActivity, MembershipDues


# ---------------------------
# MEMBER SERIALIZER
# ---------------------------
class MemberSerializer(serializers.ModelSerializer):

    class Meta:
        model = Member
        fields = "__all__"
        read_only_fields = ("created_at", "updated_at")

    # Optional: Phone validation
    def validate_phone(self, value):
        if value and len(value) < 8:
            raise serializers.ValidationError("Phone number too short.")
        return value

    # student_id unique check (extra safety)
    def validate_student_id(self, value):
        qs = Member.objects.filter(student_id=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)

        if qs.exists():
            raise serializers.ValidationError("Student ID already exists.")
        return value


# ---------------------------
# MEMBER ACTIVITY SERIALIZER
# ---------------------------
class MemberActivitySerializer(serializers.ModelSerializer):

    class Meta:
        model = MemberActivity
        fields = "__all__"
        read_only_fields = ("created_at",)


# ---------------------------
# MEMBERSHIP DUES SERIALIZER
# ---------------------------
class MembershipDuesSerializer(serializers.ModelSerializer):

    class Meta:
        model = MembershipDues
        fields = "__all__"
        read_only_fields = ("created_at", "updated_at")

    # Optional: amount must be positive
    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Amount must be greater than 0.")
        return value
