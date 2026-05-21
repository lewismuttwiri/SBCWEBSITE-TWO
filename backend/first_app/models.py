from django.db import models
from django.contrib.auth.models import User
from django.conf import settings
class Visitor(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('entered', 'Entered'),
        ('closed', 'Closed'),
    )
    VISITOR_TYPE = (
        ('guest', 'Guest'),
        ('contractor', 'Contractor'),
        ('supplier', 'Supplier'),
    )
    guard = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )
    full_name = models.CharField(max_length=200)
    phone_number = models.CharField(max_length=20)
    department = models.CharField(max_length=200)
    purpose_of_visit = models.TextField()
    id_number       = models.CharField(max_length=50)
    visitor_type = models.CharField(
        max_length=20,
        choices=VISITOR_TYPE,
        default='guest'
    )
    tools_carried = models.TextField(
        blank=True,
        null=True
    )
    has_car = models.BooleanField(default=False)
    car_plate_image = models.ImageField(
        upload_to='plates/',
        blank=True,
        null=True
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    closed_at = models.DateTimeField(
        blank=True,
        null=True
    )
     # Guard who registered
     
    guard_note      = models.TextField(blank=True)
    company_name = models.CharField(
        max_length=200,
        blank=True,
        default=""
    )
    delivery_note_number = models.CharField(
        max_length=100,
        blank=True,
        default=""
    )
    invoice_number = models.CharField(
        max_length=100,
        blank=True,
        default=""
    )
    lpo_number = models.CharField(
        max_length=100,
        blank=True,
        default=""
    )
    supplier_notes = models.TextField(
        blank=True,
        default=""
    )

    def __str__(self):
        return f"{self.full_name} — {self.status}"
