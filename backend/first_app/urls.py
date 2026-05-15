from django.urls import path
from . import views
urlpatterns = [
    path('login/', views.guard_login),
    path('visitors/', views.create_visitor), 
    path('visitors-list/', views.get_visitors),
    path("hr-login/",       views.hr_login),
    path('visitors/<int:pk>/update-status/', views.update_status), 
]
