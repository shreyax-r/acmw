from django.db import models
from django.contrib.auth.models import User


# -------------------------
# MEMBER MODEL
# -------------------------
class Member(models.Model):

    MEMBERSHIP_TYPE_CHOICES = [
        ('acmw', 'Joined through ACMW'),
        ('acm', 'Joined through ACM'),
    ]

    STATUS_CHOICES = [
        ('active', 'Active'),
        ('pending', 'Pending'),
        ('suspended', 'Suspended'),
    ]

    # ❌ KEEP user but don't depend on it
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='member_profile',
        null=True,
        blank=True
    )

    # ✅ ADD THESE (LIKE PHONE)
    name = models.CharField(max_length=100)
    email = models.EmailField()

    student_id = models.CharField(max_length=50, unique=True)
    phone = models.CharField(max_length=15)

    membership_type = models.CharField(
        max_length=20,
        choices=MEMBERSHIP_TYPE_CHOICES
    )

    join_date = models.DateField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        # ✅ SAFE (won’t crash if user is null)
        return f"{self.name} - {self.student_id}"


# -------------------------
# MEMBER ACTIVITY MODEL
# -------------------------
class MemberActivity(models.Model):

    ACTIVITY_TYPE_CHOICES = [
        ('event', 'Event'),
        ('payment', 'Payment'),
        ('meeting', 'Meeting'),
        ('other', 'Other'),
    ]

    member = models.ForeignKey(
        Member,
        on_delete=models.CASCADE,
        related_name='activities'
    )

    activity_type = models.CharField(
        max_length=20,
        choices=ACTIVITY_TYPE_CHOICES
    )

    description = models.TextField()
    date = models.DateField()

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.member.student_id} - {self.activity_type}"


# -------------------------
# MEMBERSHIP DUES MODEL
# -------------------------
class MembershipDues(models.Model):

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('overdue', 'Overdue'),
    ]

    PAYMENT_METHOD_CHOICES = [
        ('cash', 'Cash'),
        ('card', 'Card'),
    ]

    member = models.ForeignKey(
        Member,
        on_delete=models.CASCADE,
        related_name='dues'
    )

    amount = models.DecimalField(max_digits=10, decimal_places=2)

    due_date = models.DateField()
    paid_date = models.DateField(null=True, blank=True)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    payment_method = models.CharField(
        max_length=20,
        choices=PAYMENT_METHOD_CHOICES,
        null=True,
        blank=True
    )

    notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.member.student_id} - {self.amount}"