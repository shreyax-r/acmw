import os
os.environ['DJANGO_TESTING'] = '1'  # ensure this is set before tests run

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta

from accounts.models import Role, UserProfile
from .models import Event

from django.db.models.signals import post_save, pre_save
from accounts.signals import create_user_profile, set_password_send_email, change_password_send_mail
from unittest.mock import patch

User = get_user_model()

# ---------------------------
# Base setup for Event Tests
# ---------------------------
class BaseEventTests(APITestCase):

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        # Disconnect email and profile creation signals to skip emails during tests
        post_save.disconnect(create_user_profile)
        post_save.disconnect(set_password_send_email)
        pre_save.disconnect(change_password_send_mail)

    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        # Optionally reconnect signals here if needed

    def setUp(self):
        # Roles
        self.tech_role, _ = Role.objects.get_or_create(name='tech')
        self.core_role, _ = Role.objects.get_or_create(name='core')
        self.secretary_role, _ = Role.objects.get_or_create(name='secretary')

        # Users
        self.technical_user = User.objects.create_user(username='tech', email='tech@example.com')
        self.technical_user.set_password('password123')
        self.technical_user.save()
        tech_profile = UserProfile.objects.get(user=self.technical_user)
        tech_profile.team.add(self.tech_role)

        self.core_council_user = User.objects.create_user(username='core', email='core@example.com')
        self.core_council_user.set_password('password123')
        self.core_council_user.save()
        core_profile = UserProfile.objects.get(user=self.core_council_user)
        core_profile.team.add(self.core_role)

        self.secretary_user = User.objects.create_user(username='secretary', email='secretary@example.com')
        self.secretary_user.set_password('password123')
        self.secretary_user.save()
        secretary_profile = UserProfile.objects.get(user=self.secretary_user)
        secretary_profile.team.add(self.secretary_role)

        self.regular_user = User.objects.create_user(username='regular', email='regular@example.com')
        self.regular_user.set_password('password123')
        self.regular_user.save()
        UserProfile.objects.get(user=self.regular_user)

        self.unauthenticated_client = self.client

        # Events
        self.event_by_tech = Event.objects.create(
            title="Tech Event",
            date=timezone.now() + timedelta(days=1),
            created_by=self.technical_user,
            location='Lab A'
        )
        self.event_by_core = Event.objects.create(
            title="Core Event",
            date=timezone.now() + timedelta(days=2),
            created_by=self.core_council_user,
            location='Room B'
        )
        self.event_by_secretary = Event.objects.create(
            title="Secretary Event",
            date=timezone.now() + timedelta(days=3),
            created_by=self.secretary_user,
            location='Room C'
        )

        # URLs
        self.list_url = reverse('event-list')
        self.detail_url_tech = reverse('event-detail', args=[self.event_by_tech.id])
        self.detail_url_core = reverse('event-detail', args=[self.event_by_core.id])
        self.detail_url_secretary = reverse('event-detail', args=[self.event_by_secretary.id])


# ---------------------------
# Permission Tests
# ---------------------------
class TestEventPermissions(BaseEventTests):

    def test_authenticated_users_can_view_event_list(self):
        self.client.force_authenticate(user=self.regular_user)
        response = self.client.get(self.list_url, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        results = response.data.get('results', [])
        self.assertEqual(len(results), Event.objects.count())

    def test_unauthenticated_user_cannot_access_endpoints(self):
        urls = [self.list_url, self.detail_url_tech]
        for url in urls:
            response = self.unauthenticated_client.get(url, format='json')
            self.assertIn(response.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_regular_user_cannot_crud_events(self):
        self.client.force_authenticate(user=self.regular_user)
        response = self.client.post(self.list_url, {'title': 'Test Event', 'date': timezone.now().isoformat()}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        response = self.client.patch(self.detail_url_tech, {'title': 'Updated'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        response = self.client.delete(self.detail_url_tech)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


# ---------------------------
# CRUD Tests
# ---------------------------
class TestEventCRUD(BaseEventTests):

    def test_create_event_valid(self):
        self.client.force_authenticate(user=self.technical_user)
        data = {
            'title': 'New Event',
            'description': 'Event description',
            'date': (timezone.now() + timedelta(days=5)).isoformat(),
            'location': 'Venue A'
        }
        response = self.client.post(self.list_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Event.objects.last().title, 'New Event')

    def test_create_event_invalid(self):
        self.client.force_authenticate(user=self.technical_user)
        data = {'title': '', 'date': 'invalid'}
        response = self.client.post(self.list_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_retrieve_event_detail(self):
        self.client.force_authenticate(user=self.technical_user)
        response = self.client.get(self.detail_url_tech, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], self.event_by_tech.title)

    def test_update_event_partial(self):
        self.client.force_authenticate(user=self.technical_user)
        response = self.client.patch(self.detail_url_tech, {'title': 'Updated Title'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.event_by_tech.refresh_from_db()
        self.assertEqual(self.event_by_tech.title, 'Updated Title')

    def test_delete_event(self):
        self.client.force_authenticate(user=self.core_council_user)
        count = Event.objects.count()
        response = self.client.delete(self.detail_url_tech)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Event.objects.count(), count - 1)


# ---------------------------
# Filtering Tests
# ---------------------------
class TestEventFilter(BaseEventTests):

    def test_filter_my_events(self):
        self.client.force_authenticate(user=self.technical_user)
        url = f"{self.list_url}?my_events=true"
        response = self.client.get(url, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get('results', [])
        self.assertEqual(len(results), Event.objects.filter(created_by=self.technical_user).count())

    def test_filter_by_location(self):
        self.client.force_authenticate(user=self.technical_user)
        url = f"{self.list_url}?location=Room B"
        response = self.client.get(url, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get('results', [])
        events_count = Event.objects.filter(location='Room B').count()
        self.assertEqual(len(results), events_count)


# ---------------------------
# UserProfile Signals Tests
# ---------------------------
class TestUserProfileSignals(APITestCase):

    @patch('django.core.mail.send_mail')
    def test_set_password_and_email_skipped_during_test(self, mock_send_mail):
        user = User.objects.create_user(username='emailtest', email='emailtest@example.com')
        self.assertTrue(user.has_usable_password())
        mock_send_mail.assert_not_called()

    def test_profile_created_on_user_creation(self):
        user = User.objects.create_user(username='newuser', email='newuser@example.com')
        profile = UserProfile.objects.get(user=user)
        self.assertEqual(profile.email, 'newuser@example.com')
        self.assertEqual(profile.name, 'Newuser')
