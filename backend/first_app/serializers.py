from rest_framework import serializers
from .models import Visitor


class VisitorSerializer(serializers.ModelSerializer):
    car_plate_image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Visitor
        fields = '__all__'
