from django.db import models
from django.core.validators import FileExtensionValidator

class Candidate(models.Model):
    STATUS_CHOICES = [
        ("Applied", "Applied"),
        ("Shortlisted", "Shortlisted"),
        ("Selected", "Selected"),
        ("Rejected", "Rejected"),
    ]

    name = models.CharField(max_length=120)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True)
    university = models.CharField(max_length=160)
    role = models.CharField(max_length=120, default="Full Stack Developer Intern")
    resume_url = models.URLField(blank=True)

    resume = models.FileField(
        upload_to="resumes/",
        blank=True,
        null=True,
        validators=[FileExtensionValidator(["pdf"])]
    )

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Applied")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} - {self.status}"