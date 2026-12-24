from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CandidateViewSet, dashboard_stats

router = DefaultRouter()
router.register("candidates", CandidateViewSet, basename="candidate")

urlpatterns = [
    path("", include(router.urls)),
    path("dashboard/", dashboard_stats, name="dashboard"),
]
