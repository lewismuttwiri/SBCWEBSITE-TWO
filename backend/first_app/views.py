from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.utils import timezone
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import Visitor
from .serializers import VisitorSerializer

VALID_TRANSITIONS = {
    "pending": ["entered", "closed"],
    "entered": ["closed"],
    "closed": [],
}
@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def guard_login(request):
    username = request.data.get("username")
    password = request.data.get("password")
    user = authenticate(username=username, password=password)
    if user:
        return Response(
            {"success": True, "user_id": user.id, "username": user.username}
        )
    return Response({"success": False, "message": "Invalid credentials"})
@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def create_visitor(request):
    data = request.data.copy()

    if "car_plate_image" in request.FILES:
        data["car_plate_image"] = request.FILES["car_plate_image"]

    guard_id = data.get("guard_id")
    if guard_id:
        try:
            User.objects.get(id=guard_id)
            data["guard"] = guard_id
        except User.DoesNotExist:
            return Response(
                {"success": False, "message": "Invalid guard_id"}, status=400
            )
    elif request.user.is_authenticated:
        data["guard"] = request.user.id
    else:
        return Response(
            {"success": False, "message": "guard_id is required"}, status=400
        )

    serializer = VisitorSerializer(data=data, context={"request": request})
    if serializer.is_valid():
        visitor = serializer.save()
        return Response(
            {
                "success": True,
                "data": VisitorSerializer(visitor, context={"request": request}).data,
            }
        )
    return Response({"success": False, "errors": serializer.errors}, status=400)


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def get_visitors(request):
    visitors = Visitor.objects.all().order_by("-id")
    serializer = VisitorSerializer(visitors, many=True, context={"request": request})
    return Response(serializer.data)


@api_view(["PUT"])
@authentication_classes([])
@permission_classes([AllowAny])
def update_status(request, pk):
    try:
        visitor = Visitor.objects.get(id=pk)
    except Visitor.DoesNotExist:
        return Response(
            {"success": False, "message": "Visitor not found"}, status=404
        )

    new_status = request.data.get("status")

    if not new_status:
        return Response(
            {"success": False, "message": "No status provided"}, status=400
        )

    if new_status not in ["pending", "entered", "closed"]:
        return Response(
            {"success": False, "message": f"Invalid status: {new_status}"}, status=400
        )

    allowed = VALID_TRANSITIONS.get(visitor.status, [])
    if new_status not in allowed:
        return Response(
            {
                "success": False,
                "message": (
                    f"Cannot change status from '{visitor.status}' to '{new_status}'. "
                    f"Allowed transitions: {allowed}"
                ),
            },
            status=400,
        )

    visitor.status = new_status

    if new_status == "closed":
        visitor.closed_at = timezone.now()

    visitor.save()

    serializer = VisitorSerializer(visitor, context={"request": request})
    return Response({"success": True, "data": serializer.data})


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def hr_login(request):
    username = request.data.get("username")
    password = request.data.get("password")
    user = authenticate(username=username, password=password)
    if user and user.is_staff:
        return Response(
            {"success": True, "user_id": user.id, "username": user.username}
        )
    return Response({"success": False, "message": "Invalid credentials or not HR staff"})
