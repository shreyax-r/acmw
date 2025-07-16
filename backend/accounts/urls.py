from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('home/', views.home_view, name='home'),
    # path('change-password/', views.change_password_view, name='change_password'),
    # path('profile/', views.user_profile_view, name='user_profile'),
    # path('profile/update/', views.update_profile_view, name='update_profile'),
]