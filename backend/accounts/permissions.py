from rest_framework import permissions, status

class BasePermission(permissions.BasePermission):
    """
    Custom permission to only allow authenticated users.
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False  
        try:
            user_roles = list(request.user.profile.team.values_list('name', flat=True))
        except:
            return False 
        
        return any(role in user_roles for role in self.required_roles)
    
class IsCoreCouncil(permissions):
    required_roles = ['core']

class IsSecretary(permissions):
    required_roles = ['secretary']

class IsCreative(permissions):
    required_roles = ['creative']

class IsMembership(permissions):
    required_roles = ['membership']

class IsTechnical(permissions):
    required_roles = ['tech']

class IsMarketing(permissions):
    required_roles = ['marketing']

class IsDevOps(permissions):
    required_roles = ['devops']

class IsManager(permissions):
    required_roles = ['manager']

class IsOther(permissions):
    required_roles = ['other']
        