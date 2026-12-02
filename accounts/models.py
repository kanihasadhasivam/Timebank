
from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):

    ROLE_CHOICES = [
        ('Admin', 'Admin'),
        ('Member', 'Member'),
        ('Verifier', 'Verifier'),
    ]

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='Member'
    )

    time_credit_balance = models.PositiveIntegerField(default=1)

    def __str__(self):
        return self.username


class Skill(models.Model):

    CATEGORY_CHOICES = [
        ('Education', 'Education'),
        ('Technology', 'Technology'),
        ('Design', 'Design'),
        ('Cooking', 'Cooking'),
        ('Other', 'Other'),
    ]

    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
    ]

    title = models.CharField(max_length=100)
    description = models.TextField()

    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='skills'
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Pending'
    )

    def __str__(self):
        return self.title


class Category(models.Model):
    name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.name
    
class ExchangeRequest(models.Model):

    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Accepted', 'Accepted'),
        ('Rejected', 'Rejected'),
        ('Completed', 'Completed'),
    ]

    requester = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='sent_requests'
    )

    skill = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        related_name='exchange_requests'
    )

    message = models.TextField()

    requested_hours = models.PositiveIntegerField(default=1)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Pending'
    )

    completion_code = models.CharField(
        max_length=6,
        null=True,
        blank=True
    )

    completion_requested = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.requester.username} - {self.skill.title}"
    

class ClassSession(models.Model):

    CLASS_MODE_CHOICES = [
        ('Zoom', 'Zoom'),
        ('Google Meet', 'Google Meet'),
    ]

    STATUS_CHOICES = [
        ('Scheduled', 'Scheduled'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
    ]

    exchange_request = models.OneToOneField(
        ExchangeRequest,
        on_delete=models.CASCADE,
        related_name='class_session'
    )

    title = models.CharField(max_length=200)
    description = models.TextField()

    class_mode = models.CharField(
        max_length=20,
        choices=CLASS_MODE_CHOICES
    )

    scheduled_date = models.DateField()
    scheduled_time = models.TimeField()
    duration = models.PositiveIntegerField()

    # Meeting Link (Optional)
    meeting_link = models.URLField(
        blank=True,
        null=True
    )

    # Zoom Meeting ID (Optional)
    meeting_id = models.CharField(
        max_length=50,
        blank=True,
        null=True
    )

    # Zoom Passcode (Optional)
    zoom_passcode = models.CharField(
        max_length=50,
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Scheduled'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title



class TimeTransaction(models.Model):

    TRANSACTION_TYPES = [
        ('Credit', 'Credit'),
        ('Debit', 'Debit'),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='transactions'
    )

    transaction_type = models.CharField(
        max_length=10,
        choices=TRANSACTION_TYPES
    )

    hours = models.PositiveIntegerField()

    description = models.CharField(max_length=200)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.transaction_type}"
