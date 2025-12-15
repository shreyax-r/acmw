from rest_framework import permissions

class BasePermission(permissions.BasePermission):
    """
    Custom permission to only allow authenticated users.
    """
    required_roles = []  # Default empty list

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        try:
            user_roles = list(request.user.profile.team.values_list('name', flat=True))
        except:
            return False

        return any(role in user_roles for role in self.required_roles)


class IsCoreCouncil(BasePermission):
    required_roles = ['core']

class IsSecretary(BasePermission):
    required_roles = ['secretary']

class IsCreative(BasePermission):
    required_roles = ['creative']

class IsMembership(BasePermission):
    required_roles = ['membership']

class IsTechnical(BasePermission):
    required_roles = ['tech']

class IsMarketing(BasePermission):
    required_roles = ['marketing']

class IsDevOps(BasePermission):
    required_roles = ['devops']

class IsManager(BasePermission):
    required_roles = ['manager']

class IsOther(BasePermission):
    required_roles = ['other']
