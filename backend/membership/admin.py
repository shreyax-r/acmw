from django.contrib import admin
from .models import Member, MemberActivity, MembershipDues


# ---------------------------
# MEMBER ADMIN
# ---------------------------
@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display = (
        "student_id",
        "name",
        "email",
        "membership_type",
        "status",
        "join_date",
        "is_active",
    )

    list_filter = (
        "membership_type",
        "status",
        "is_active",
        "join_date",
    )

    search_fields = (
        "student_id",
        "name",
        "email",
        "phone",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    ordering = ("-join_date",)


# ---------------------------
# MEMBER ACTIVITY ADMIN
# ---------------------------
@admin.register(MemberActivity)
class MemberActivityAdmin(admin.ModelAdmin):
    list_display = (
        "member",
        "activity_type",
        "date",
        "created_at",
    )

    list_filter = (
        "activity_type",
        "date",
    )

    search_fields = (
        "member__student_id",
        "member__name",
        "member__email",
        "description",
    )

    readonly_fields = ("created_at",)

    ordering = ("-date",)


# ---------------------------
# MEMBERSHIP DUES ADMIN
# ---------------------------
@admin.register(MembershipDues)
class MembershipDuesAdmin(admin.ModelAdmin):
    list_display = (
        "member",
        "amount",
        "status",
        "due_date",
        "paid_date",
    )

    list_filter = (
        "status",
        "due_date",
        "payment_method",
    )

    search_fields = (
        "member__student_id",
        "member__name",
        "member__email",
        "notes",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    ordering = ("-due_date",)
