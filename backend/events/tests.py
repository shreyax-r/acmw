from django.test import TestCase
import os
from datetime import datetime, timedelta
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone

from accounts.models import UserRoles  # Assuming UserRoles is defined here
from .models import Event, EventImage

User = get_user_model()

class BaseEventTests(APITestCase):
    """
    Base class for setting up test users and events for reuse.
    """
    def setUp(self):
        # Create different user roles for permission testing
        self.technical_user = User.objects.create_user(
            username='tech', password='password123', role=UserRoles.TECHNICAL
        )
        self.core_council_user = User.objects.create_user(
            username='core', password='password123', role=UserRoles.CORE_COUNCIL
        )
        self.secretary_user = User.objects.create_user(
            username='secretary', password='password123', role=UserRoles.SECRETARY
        )
        self.regular_user = User.objects.create_user(
            username='regular', password='password123'
        )
        self.unauthenticated_client = self.client

        # Create test event and related image
        self.event_by_tech = Event.objects.create(
            title="Tech Team Event",
            date=timezone.now() + timedelta(days=1),
            created_by=self.technical_user,
            location="Lab A"
        )
        self.event_by_core = Event.objects.create(
            title="Core Council Event",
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
        self.event_image = EventImage.objects.create(
            event=self.event_by_tech,
            image=SimpleUploadedFile("event.jpg", b"file_content", content_type="image/jpeg"),
            uploaded_by=self.technical_user
        )

        # URLs for EventViewSet
        self.list_url = reverse('event-list')
        self.detail_url_tech = reverse('event-detail', args=[self.event_by_tech.id])
        self.detail_url_core = reverse('event-detail', args=[self.event_by_core.id])
        self.detail_url_secretary = reverse('event-detail', args=[self.event_by_secretary.id])
        
        # URLs for custom actions
        self.images_upload_url = reverse('event-images', args=[self.event_by_tech.id])
        self.images_delete_url = reverse('event-delete-image', args=[self.event_by_tech.id, self.event_image.id])

class EventPermissionTests(BaseEventTests):

    def test_authenticated_users_can_view_event_list(self):
        self.client.force_authenticate(user=self.regular_user)
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), Event.objects.count())

    def test_unauthenticated_user_cannot_access_event_endpoints(self):
        # CRUD operations
        response_list = self.unauthenticated_client.get(self.list_url)
        self.assertEqual(response_list.status_code, status.HTTP_401_UNAUTHORIZED)
        
        response_create = self.unauthenticated_client.post(self.list_url, {})
        self.assertEqual(response_create.status_code, status.HTTP_401_UNAUTHORIZED)
        
        response_retrieve = self.unauthenticated_client.get(self.detail_url_tech)
        self.assertEqual(response_retrieve.status_code, status.HTTP_401_UNAUTHORIZED)
        
        # Custom actions
        response_image_upload = self.unauthenticated_client.post(self.images_upload_url, {})
        self.assertEqual(response_image_upload.status_code, status.HTTP_401_UNAUTHORIZED)
        
        response_image_delete = self.unauthenticated_client.delete(self.images_delete_url)
        self.assertEqual(response_image_delete.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_regular_user_cannot_create_event(self):
        self.client.force_authenticate(user=self.regular_user)
        data = {'title': 'New Event', 'date': timezone.now()}
        response = self.client.post(self.list_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_regular_user_cannot_update_event(self):
        self.client.force_authenticate(user=self.regular_user)
        data = {'title': 'Updated Title'}
        response = self.client.patch(self.detail_url_tech, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_regular_user_cannot_delete_event(self):
        self.client.force_authenticate(user=self.regular_user)
        response = self.client.delete(self.detail_url_tech)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_authorized_users_can_create_event(self):
        for user in [self.technical_user, self.core_council_user, self.secretary_user]:
            self.client.force_authenticate(user=user)
            data = {'title': f'Event by {user.username}', 'date': timezone.now()}
            response = self.client.post(self.list_url, data, format='json')
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
            
class EventCRUDTests(BaseEventTests):

    def test_create_event_with_valid_data(self):
        self.client.force_authenticate(user=self.technical_user)
        data = {
            'title': 'New Valid Event',
            'description': 'A valid description.',
            'date': timezone.now() + timedelta(days=10),
            'location': 'Venue A',
            'budget': 500.00,
        }
        response = self.client.post(self.list_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Event.objects.count(), 4)
        self.assertEqual(Event.objects.last().title, 'New Valid Event')
        self.assertEqual(Event.objects.last().created_by, self.technical_user)

    def test_create_event_with_invalid_data(self):
        self.client.force_authenticate(user=self.technical_user)
        data = {
            'title': '', # Invalid, should not be blank
            'date': 'invalid-date' # Invalid format
        }
        response = self.client.post(self.list_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('title', response.data)
        self.assertIn('date', response.data)
        self.assertEqual(Event.objects.count(), 3)

    def test_retrieve_event_detail(self):
        self.client.force_authenticate(user=self.regular_user)
        response = self.client.get(self.detail_url_tech)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], self.event_by_tech.title)

    def test_update_event_partial(self):
        self.client.force_authenticate(user=self.technical_user)
        data = {'title': 'Updated Title', 'status': 'completed'}
        response = self.client.patch(self.detail_url_tech, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.event_by_tech.refresh_from_db()
        self.assertEqual(self.event_by_tech.title, 'Updated Title')
        self.assertEqual(self.event_by_tech.status, 'completed')

    def test_delete_event(self):
        self.client.force_authenticate(user=self.core_council_user)
        initial_count = Event.objects.count()
        response = self.client.delete(self.detail_url_tech)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Event.objects.count(), initial_count - 1)
        self.assertFalse(Event.objects.filter(id=self.event_by_tech.id).exists())

class EventCustomActionsTests(BaseEventTests):

    def test_upload_event_image(self):
        self.client.force_authenticate(user=self.technical_user)
        image = SimpleUploadedFile("new_image.jpg", b"file_content", content_type="image/jpeg")
        data = {'image': image}
        
        initial_image_count = EventImage.objects.count()
        response = self.client.post(self.images_upload_url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(EventImage.objects.count(), initial_image_count + 1)
        
        # Verify the image is linked to the correct event and user
        uploaded_image = EventImage.objects.last()
        self.assertEqual(uploaded_image.event, self.event_by_tech)
        self.assertEqual(uploaded_image.uploaded_by, self.technical_user)
        
    def test_upload_invalid_file(self):
        self.client.force_authenticate(user=self.technical_user)
        text_file = SimpleUploadedFile("document.txt", b"some text", content_type="text/plain")
        data = {'image': text_file}
        response = self.client.post(self.images_upload_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('image', response.data)

    def test_delete_event_image(self):
        self.client.force_authenticate(user=self.technical_user)
        initial_image_count = EventImage.objects.count()
        response = self.client.delete(self.images_delete_url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(EventImage.objects.count(), initial_image_count - 1)
        self.assertFalse(EventImage.objects.filter(id=self.event_image.id).exists())

    def test_delete_non_existent_image(self):
        self.client.force_authenticate(user=self.technical_user)
        fake_id = 999
        non_existent_url = reverse('event-delete-image', args=[self.event_by_tech.id, fake_id])
        response = self.client.delete(non_existent_url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertIn('error', response.data)

class EventFilterTests(BaseEventTests):

    def test_filter_by_my_events(self):
        self.client.force_authenticate(user=self.technical_user)
        my_events_url = self.list_url + '?my_events=true'
        response = self.client.get(my_events_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Should only get the event created by the technical user
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['created_by']['username'], self.technical_user.username)

    def test_filter_by_status(self):
        self.client.force_authenticate(user=self.technical_user)
        self.event_by_core.status = 'ongoing'
        self.event_by_core.save()
        
        ongoing_events_url = self.list_url + '?status=ongoing'
        response = self.client.get(ongoing_events_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['status'], 'ongoing')

    def test_filter_by_location(self):
        self.client.force_authenticate(user=self.technical_user)
        filtered_url = self.list_url + '?location=Room%20B'
        response = self.client.get(filtered_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['location'], 'Room B')
