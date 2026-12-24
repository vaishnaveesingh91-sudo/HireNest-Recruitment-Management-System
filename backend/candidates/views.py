from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.db.models import Count
from .models import Candidate
from .serializers import CandidateSerializer

class CandidateViewSet(viewsets.ModelViewSet):
    queryset = Candidate.objects.all()
    serializer_class = CandidateSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    search_fields = ["name", "email", "university", "role"]
    ordering_fields = ["created_at", "name"]

@api_view(["GET"])
def dashboard_stats(request):
    counts = {item["status"]: item["total"] for item in
              Candidate.objects.values("status").annotate(total=Count("id"))}
    total = Candidate.objects.count()

    return Response({
        "total": total,
        "applied": counts.get("Applied", 0),
        "shortlisted": counts.get("Shortlisted", 0),
        "selected": counts.get("Selected", 0),
        "rejected": counts.get("Rejected", 0),
    })