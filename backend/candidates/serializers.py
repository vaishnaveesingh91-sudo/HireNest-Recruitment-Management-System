from rest_framework import serializers
from .models import Candidate

class CandidateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Candidate
        fields = "__all__"
        read_only_fields = ["id", "created_at"]

    def validate_resume(self, value):
        if value:
            if value.size > 5 * 1024 * 1024:
                raise serializers.ValidationError(
                    "Resume size must not exceed 5 MB."
                )

            if not value.name.lower().endswith(".pdf"):
                raise serializers.ValidationError(
                    "Only PDF files are allowed."
                )

            header = value.read(5)
            value.seek(0)

            if header != b"%PDF-":
                raise serializers.ValidationError(
                    "Please upload a valid PDF file."
                )

        return value