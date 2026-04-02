from django.core.management.base import BaseCommand
from django.db import connection
from django.contrib.auth.models import User
from membership.models import Member, MembershipDues

class Command(BaseCommand):
    help = "Check system health and data integrity"

    def handle(self, *args, **options):
        self.stdout.write("🔍 SYSTEM HEALTH CHECK")
        self.stdout.write("=" * 40)
        
        # Database connection
        try:
            connection.ensure_connection()
            self.stdout.write("✅ Database connection: OK")
        except Exception as e:
            self.stdout.write(f"❌ Database connection: {e}")
            return
        
        # Basic counts
        users = User.objects.count()
        members = Member.objects.count()
        dues = MembershipDues.objects.count()
        
        self.stdout.write(f"\n📊 DATA COUNTS:")
        self.stdout.write(f"  Users: {users}")
        self.stdout.write(f"  Members: {members}")
        self.stdout.write(f"  Dues Records: {dues}")
        
        # Check for orphans
        members_no_user = Member.objects.filter(user__isnull=True).count()
        if members_no_user > 0:
            self.stdout.write(f"⚠️  Warning: {members_no_user} members without user")
        
        self.stdout.write("\n" + "=" * 40)
        self.stdout.write("✅ Health check completed")
