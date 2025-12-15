from rest_framework import serializers

from .models import Event, EventImage, EventReport


class EventImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = EventImage
        fields = ["id", "image", "image_url", "uploaded_at"]

    def create(self, validated_data):
        request = self.context.get("request")
        user = request.user if request else None
        event = self.context.get("event")
        return EventImage.objects.create(uploaded_by=user, event=event, **validated_data)

    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return None


class EventSerializer(serializers.ModelSerializer):
    images = EventImageSerializer(many=True, read_only=True)
    uploaded_images = serializers.ListField(
        child=serializers.ImageField(), write_only=True, required=False
    )

    class Meta:
        model = Event
        fields = [
            "id",
            "title",
            "description",
            "date",
            "status",
            "location",
            "budget",
            "participants",
            "finalized",
            "images",
            "uploaded_images",
        ]
        read_only_fields = ["created_by"]

    def create(self, validated_data):
        uploaded_images = validated_data.pop("uploaded_images", [])
        # Do NOT set created_by here; it will be passed by view save() call
        event = Event.objects.create(**validated_data)

        for image in uploaded_images:
            EventImage.objects.create(event=event, image=image)

        return event


class EventReportSerializer(serializers.ModelSerializer):
    event = serializers.PrimaryKeyRelatedField(queryset=Event.objects.all())

    class Meta:
        model = EventReport
        fields = "__all__"
