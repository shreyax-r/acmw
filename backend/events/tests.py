from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from datetime import timedelta

from accounts.models import UserRoles  # Ensure this exists
from .models import Event, EventImage

User = get_user_model()

class BaseEventTests(APITestCase):
    def setUp(self):
        # Users
        self.technical_user = User.objects.create_user(username='tech', password='password123', role=UserRoles.TECHNICAL)
        self.core_council_user = User.objects.create_user(username='core', password='password123', role=UserRoles.CORE_COUNCIL)
        self.secretary_user = User.objects.create_user(username='secretary', password='password123', role=UserRoles.SECRETARY)
        self.regular_user = User.objects.create_user(username='regular', password='password123')
        self.unauthenticated_client = self.client

        # Events
        self.event_by_tech = Event.objects.create(
            title="Tech Event",
            date=timezone.now() + timedelta(days=1),
            created_by=self.technical_user,
            location="Lab A"
        )
        self.event_by_core = Event.objects.create(
            title="Core Event",
            date=timezone.now() + timedelta(days=2),
            created_by=self.core_council_user,
            location="Room B"
        )
        self.event_by_secretary = Event.objects.create(
            title="Secretary Event",
            date=timezone.now() + timedelta(days=3),
            created_by=self.secretary_user,
            location="Room C"
        )

        # Event Image
        self.event_image = EventImage.objects.create(
            event=self.event_by_tech,
            image=SimpleUploadedFile("event.jpg", b"file_content", content_type="image/jpeg"),
            uploaded_by=self.technical_user
        )

        # URLs
        self.list_url = reverse('event-list')
        self.detail_url_tech = reverse('event-detail', args=[self.event_by_tech.id])
        self.detail_url_core = reverse('event-detail', args=[self.event_by_core.id])
        self.detail_url_secretary = reverse('event-detail', args=[self.event_by_secretary.id])
        self.images_upload_url = reverse('event-images', args=[self.event_by_tech.id])
        self.images_delete_url = reverse('event-delete-image', args=[self.event_by_tech.id, self.event_image.id])

# -----------------------------
# Permission Tests
# -----------------------------
class EventPermissionTests(BaseEventTests):

    def test_authenticated_users_can_view_event_list(self):
        self.client.force_authenticate(user=self.regular_user)
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), Event.objects.count())

    def test_unauthenticated_user_cannot_access_endpoints(self):
        urls = [
            self.list_url,
            self.detail_url_tech,
            self.images_upload_url,
            self.images_delete_url
        ]
        for url in urls:
            resp = self.unauthenticated_client.get(url) if 'list' in url or 'detail' in url else self.unauthenticated_client.post(url, {})
            self.assertIn(resp.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_regular_user_cannot_crud_events(self):
        self.client.force_authenticate(user=self.regular_user)
        # Create
        response = self.client.post(self.list_url, {'title': 'Test Event', 'date': timezone.now()}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        # Update
        response = self.client.patch(self.detail_url_tech, {'title': 'Updated'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        # Delete
        response = self.client.delete(self.detail_url_tech)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

# -----------------------------
# CRUD Tests
# -----------------------------
class EventCRUDTests(BaseEventTests):

    def test_create_event_valid(self):
        self.client.force_authenticate(user=self.technical_user)
        data = {
            'title': 'New Event',
            'description': 'Event description',
            'date': timezone.now() + timedelta(days=5),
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
        self.client.force_authenticate(user=self.regular_user)
        response = self.client.get(self.detail_url_tech)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], self.event_by_tech.title)

    def test_update_event_partial(self):
        self.client.force_authenticate(user=self.technical_user)
        data = {'title': 'Updated Title'}
        response = self.client.patch(self.detail_url_tech, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.event_by_tech.refresh_from_db()
        self.assertEqual(self.event_by_tech.title, 'Updated Title')

    def test_delete_event(self):
        self.client.force_authenticate(user=self.core_council_user)
        count = Event.objects.count()
        response = self.client.delete(self.detail_url_tech)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Event.objects.count(), count - 1)

# -----------------------------
# Custom Actions (Images)
# -----------------------------
class EventImageTests(BaseEventTests):

    def test_upload_image(self):
        self.client.force_authenticate(user=self.technical_user)
        image = SimpleUploadedFile("new.jpg", b"content", content_type="image/jpeg")
        response = self.client.post(self.images_upload_url, {'image': image})
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_upload_invalid_file(self):
        self.client.force_authenticate(user=self.technical_user)
        text_file = SimpleUploadedFile("text.txt", b"content", content_type="text/plain")
        response = self.client.post(self.images_upload_url, {'image': text_file})
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_delete_image(self):
        self.client.force_authenticate(user=self.technical_user)
        response = self.client.delete(self.images_delete_url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

# -----------------------------
# Filtering Tests
# -----------------------------
class EventFilterTests(BaseEventTests):

    def test_filter_my_events(self):
        self.client.force_authenticate(user=self.technical_user)
        url = f"{self.list_url}?my_events=true"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['created_by']['username'], self.technical_user.username)

    def test_filter_by_location(self):
        self.client.force_authenticate(user=self.technical_user)
        url = f"{self.list_url}?location=Room B"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data[0]['location'], 'Room B')

