from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import login_view, logout_view, home_view, change_password

urlpatterns = [
    path('login/', login_view, name='login'),
    path('logout/', logout_view, name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('home/', home_view, name='home'),
    path('change-password/', change_password, name='change_password'),
    # Optional profile routes if implemented
    # path('profile/', views.user_profile_view, name='user_profile'),
    # path('profile/update/', views.update_profile_view, name='update_profile'),
]
