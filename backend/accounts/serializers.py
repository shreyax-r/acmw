from rest_framework import serializers
from .models import UserProfile, Role
from django.contrib.auth.models import User

class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = ['id', 'name', 'permissions']
        read_only_fields = ['id']
        
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']
        read_only_fields = ['id']
        
class UserProfileSerializer(serializers.ModelSerializer):
    team = RoleSerializer(many=True, read_only=True)
    user = UserSerializer(read_only=True)
    class Meta:
        model = UserProfile
        fields = ['id', 'user', 'name', 'email', 'phone_number', 'whats_app_number', 'position', 'team', 'alumni']
        read_only_fields = ['user']
        extra_kwargs = {
            'password': {'write_only': True, 'required': False},
        }
        