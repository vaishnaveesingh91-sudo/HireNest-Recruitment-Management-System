from django.contrib import admin
from .models import Candidate
@admin.register(Candidate)
class CandidateAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "university", "role", "status", "created_at")
    list_filter = ("status", "university")
    search_fields = ("name", "email", "university")
