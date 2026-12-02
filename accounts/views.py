from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied

from django.db import transaction
from django.db.models import F, Q
from django.shortcuts import get_object_or_404

import random

from .models import (
    User,
    Skill,
    ExchangeRequest,
    TimeTransaction,
    Category,
    ClassSession
)

from .serializers import (
    RegisterSerializer,
    SkillSerializer,
    ExchangeRequestSerializer,
    ExchangeRequestUpdateSerializer,
    TimeTransactionSerializer,
    ProfileSerializer,
    ChangePasswordSerializer,
    UserListSerializer,
    AdminUserUpdateSerializer,
    CommonDashboardSerializer,
    CategorySerializer,
    ClassSessionSerializer,
)

from .permissions import IsVerifier, IsAdmin


# =========================================================
# REGISTER
# =========================================================

@api_view(['POST'])
@permission_classes([AllowAny])
def RegisterView(request):

    serializer = RegisterSerializer(
        data=request.data
    )

    if serializer.is_valid():

        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# =========================================================
# SKILL LIST + CREATE
# =========================================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def SkillListCreateView(request):

    if request.method == 'GET':

        if request.user.role == 'Verifier':

            skills = Skill.objects.all()

        else:

            skills = Skill.objects.filter(
                user=request.user
            )

        serializer = SkillSerializer(
            skills,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    if request.method == 'POST':

        serializer = SkillSerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save(
                user=request.user
            )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# =========================================================
# SKILL APPROVAL
# =========================================================

@api_view(['PATCH'])
@permission_classes([IsVerifier])
def SkillApprovalView(request, pk):

    try:

        skill = Skill.objects.get(
            pk=pk
        )

    except Skill.DoesNotExist:

        return Response(
            {"error": "Skill not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    skill.status = 'Approved'
    skill.save()

    return Response(
        {
            "message":
            "Skill approved successfully"
        },
        status=status.HTTP_200_OK
    )


# =========================================================
# SKILL REJECTION
# =========================================================

@api_view(['PATCH'])
@permission_classes([IsVerifier])
def SkillRejectionView(request, pk):

    try:

        skill = Skill.objects.get(
            pk=pk
        )

    except Skill.DoesNotExist:

        return Response(
            {"error": "Skill not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    skill.status = 'Rejected'
    skill.save()

    return Response(
        {
            "message":
            "Skill rejected successfully"
        },
        status=status.HTTP_200_OK
    )


# =========================================================
# CHECK ROLE
# =========================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def CheckRoleView(request):

    return Response({
        "username":
            request.user.username,

        "role":
            request.user.role
    })


# =========================================================
# EXCHANGE REQUEST LIST + CREATE
# =========================================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def ExchangeRequestListCreateView(request):

    if request.method == 'GET':

        requests = ExchangeRequest.objects.filter(
            Q(requester=request.user) |
            Q(skill__user=request.user)
        ).distinct()

        serializer = ExchangeRequestSerializer(
            requests,
            many=True,
            context={'request': request}
        )

        return Response(serializer.data, status=status.HTTP_200_OK)
        
        
    if request.method == 'POST':
        serializer = ExchangeRequestSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():

            serializer.save(
                 requester=request.user
            )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
# =========================================================
# EXCHANGE REQUEST UPDATE
# =========================================================

@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def ExchangeRequestUpdateView(request, pk):

    try:

        exchange_request = ExchangeRequest.objects.get(
            pk=pk,
            skill__user=request.user
        )

    except ExchangeRequest.DoesNotExist:

        return Response(
            {
                "error":
                "Exchange request not found"
            },
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = ExchangeRequestUpdateSerializer(
        exchange_request,
        data=request.data,
        partial=request.method == 'PATCH'
    )

    serializer.is_valid(
        raise_exception=True
    )

    serializer.save()

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


# =========================================================
# TIME TRANSACTION
# =========================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def TimeTransactionView(request):

    if request.user.role == 'Admin':

        transactions = TimeTransaction.objects.all()

    else:

        transactions = TimeTransaction.objects.filter(
            user=request.user
        )

    serializer = TimeTransactionSerializer(
        transactions,
        many=True
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


# =========================================================
# PROFILE
# =========================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def ProfileView(request):

    serializer = ProfileSerializer(
        request.user
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


# =========================================================
# PROFILE UPDATE
# =========================================================

@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def ProfileUpdateView(request):

    serializer = ProfileSerializer(
        request.user,
        data=request.data,
        partial=request.method == 'PATCH'
    )

    serializer.is_valid(
        raise_exception=True
    )

    serializer.save()

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


# =========================================================
# DELETE ACCOUNT
# =========================================================

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def DeleteAccountView(request):

    user = get_object_or_404(
        User,
        id=request.user.id
    )

    user.delete()

    return Response(
        status=status.HTTP_204_NO_CONTENT
    )


# =========================================================
# CHANGE PASSWORD
# =========================================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ChangePasswordView(request):

    serializer = ChangePasswordSerializer(
        data=request.data,
        context={
            'request': request
        }
    )

    serializer.is_valid(
        raise_exception=True
    )

    serializer.save()

    return Response({
        "message":
        "Password changed successfully."
    })


# =========================================================
# ADMIN USER LIST
# =========================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_list(request):

    if request.user.role != 'Admin':

        raise PermissionDenied(
            "Only Admin can view users."
        )

    users = User.objects.all().order_by(
        'id'
    )

    serializer = UserListSerializer(
        users,
        many=True
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


# =========================================================
# ADMIN USER DETAIL
# =========================================================

@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def user_detail(request, pk):

    if request.user.role != 'Admin':

        raise PermissionDenied(
            "Only Admin can manage users."
        )

    user = get_object_or_404(
        User,
        pk=pk
    )

    if request.method == 'GET':

        serializer = UserListSerializer(
            user
        )

        return Response(
            serializer.data
        )

    if request.method in ['PUT', 'PATCH']:

        serializer = AdminUserUpdateSerializer(
            user,
            data=request.data,
            partial=request.method == 'PATCH'
        )

        serializer.is_valid(
            raise_exception=True
        )

        serializer.save()

        return Response(
            serializer.data
        )

    if request.method == 'DELETE':

        if user.id == request.user.id:

            raise PermissionDenied(
                "Admin cannot delete their own account here."
            )

        user.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )


# =========================================================
# COMMON DASHBOARD
# =========================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def common_dashboard(request):

    user = request.user

    role_prefix = {
        'Admin': 'AD',
        'Member': 'MB',
        'Verifier': 'VR',
    }

    dashboard_data = {
        'user_id':
            f"{role_prefix[user.role]}{user.id:03d}",

        'username':
            user.username,

        'role':
            user.role,
    }

    # -----------------------------
    # ADMIN
    # -----------------------------

    if user.role == 'Admin':

        dashboard_data.update({

            'total_users':
                User.objects.count(),

            'total_admins':
                User.objects.filter(
                    role='Admin'
                ).count(),

            'total_members':
                User.objects.filter(
                    role='Member'
                ).count(),

            'total_verifiers':
                User.objects.filter(
                    role='Verifier'
                ).count(),

            'total_skills':
                Skill.objects.count(),

            'pending_skills':
                Skill.objects.filter(
                    status='Pending'
                ).count(),

            'approved_skills':
                Skill.objects.filter(
                    status='Approved'
                ).count(),

            'rejected_skills':
                Skill.objects.filter(
                    status='Rejected'
                ).count(),

            'total_exchange_requests':
                ExchangeRequest.objects.count(),

            'pending_exchange_requests':
                ExchangeRequest.objects.filter(
                    status='Pending'
                ).count(),

            'total_transactions':
                TimeTransaction.objects.count(),
        })

    # -----------------------------
    # MEMBER
    # -----------------------------

    elif user.role == 'Member':

        my_requests = ExchangeRequest.objects.filter(
            Q(requester=user) |
            Q(skill__user=user)
        )

        dashboard_data.update({

            'my_skills':
                Skill.objects.filter(
                    user=user
                ).count(),

            'my_requests':
                my_requests.count(),

            'completed_requests':
                my_requests.filter(
                    status='Completed'
                ).count(),

            'time_credit_balance':
                user.time_credit_balance,
        })

    # -----------------------------
    # VERIFIER
    # -----------------------------

    elif user.role == 'Verifier':

        dashboard_data.update({

            'total_skills':
                Skill.objects.count(),

            'pending_skills':
                Skill.objects.filter(
                    status='Pending'
                ).count(),

            'approved_skills':
                Skill.objects.filter(
                    status='Approved'
                ).count(),

            'rejected_skills':
                Skill.objects.filter(
                    status='Rejected'
                ).count(),
        })

    else:

        raise PermissionDenied(
            "Invalid user role."
        )

    serializer = CommonDashboardSerializer(
        dashboard_data
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


# =========================================================
# BROWSE SKILLS
# =========================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def browse_skills(request):

    skills = Skill.objects.filter(
        status='Approved'
    ).exclude(
        user=request.user
    )

    search = request.query_params.get(
        'search'
    )

    if search:

        skills = skills.filter(
            title__icontains=search
        )

    category = request.query_params.get(
        'category'
    )

    if category:

        skills = skills.filter(
            category__iexact=category
        )

    serializer = SkillSerializer(
        skills,
        many=True
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


# =========================================================
# CLEAR EXCHANGE REQUESTS
# =========================================================

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def ExchangeRequestClearView(
    request,
    request_type
):

    if request_type == 'sent':

        queryset = ExchangeRequest.objects.filter(
            requester=request.user
        )

    elif request_type == 'received':

        queryset = ExchangeRequest.objects.filter(
            skill__user=request.user
        )

    else:

        return Response(
            {
                "error":
                "Invalid request type"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    count = queryset.count()

    queryset.delete()

    return Response({
        "message":
        f"{count} requests deleted successfully"
    })


# =========================================================
# GENERATE COMPLETION CODE
# =========================================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def GenerateCompletionCodeView(request, pk):

    try:

        exchange = ExchangeRequest.objects.get(
            pk=pk
        )

    except ExchangeRequest.DoesNotExist:

        return Response(
            {
                "error":
                "Exchange request not found"
            },
            status=status.HTTP_404_NOT_FOUND
        )

    if exchange.skill.user != request.user:

        return Response(
            {
                "error":
                "Only skill owner can generate code"
            },
            status=status.HTTP_403_FORBIDDEN
        )

    if exchange.status != 'Accepted':

        return Response(
            {
                "error":
                "Request must be accepted first"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if exchange.completion_code:

        return Response({
            "code":
                exchange.completion_code
        })

    code = str(
        random.randint(
            100000,
            999999
        )
    )

    exchange.completion_code = code

    exchange.save()

    return Response({
        "message":
            "Completion code generated successfully",

        "code":
            code
    })


# =========================================================
# SUBMIT COMPLETION CODE
# =========================================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def SubmitCompletionCodeView(request, pk):

    try:

        exchange = ExchangeRequest.objects.get(
            pk=pk
        )

    except ExchangeRequest.DoesNotExist:

        return Response(
            {
                "error":
                "Exchange request not found"
            },
            status=status.HTTP_404_NOT_FOUND
        )

    if exchange.requester != request.user:

        return Response(
            {
                "error":
                "Only requester can submit the code"
            },
            status=status.HTTP_403_FORBIDDEN
        )

    if exchange.status != "Accepted":

        return Response(
            {
                "error":
                "Request must be accepted first"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    entered_code = str(
        request.data.get(
            "completion_code",
            ""
        )
    ).strip()

    if not entered_code:

        return Response(
            {
                "error":
                "Completion code is required"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if exchange.completion_code != entered_code:

        return Response(
            {
                "error":
                "Invalid completion code"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    exchange.completion_requested = True

    exchange.save(
        update_fields=[
            "completion_requested"
        ]
    )

    return Response({
        "message":
            "Completion code verified successfully",

        "completion_requested":
            True
    })


# =========================================================
# COMPLETE EXCHANGE REQUEST
# =========================================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def CompleteExchangeRequestView(request, pk):

    try:

        exchange = ExchangeRequest.objects.get(
            pk=pk
        )

    except ExchangeRequest.DoesNotExist:

        return Response(
            {
                "error":
                "Exchange request not found"
            },
            status=status.HTTP_404_NOT_FOUND
        )

    # Only skill owner can complete
    if exchange.skill.user != request.user:

        return Response(
            {
                "error":
                "Only skill owner can complete this service"
            },
            status=status.HTTP_403_FORBIDDEN
        )

    # Check request status
    if exchange.status != "Accepted":

        return Response(
            {
                "error":
                "Request must be accepted first"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # Check requester confirmation
    if not exchange.completion_requested:

        return Response(
            {
                "error":
                "Requester has not submitted the completion code"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # Check class session
    class_session = ClassSession.objects.filter(
        exchange_request=exchange
    ).first()

    if not class_session:

        return Response(
            {
                "error":
                "No class session scheduled for this request"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if class_session.status != "Scheduled":

        return Response(
            {
                "error":
                "Class session is already completed or cancelled"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    requester = exchange.requester
    skill_owner = exchange.skill.user
    hours = exchange.requested_hours

    with transaction.atomic():

        # Deduct credits from requester
        updated = User.objects.filter(
            id=requester.id,
            time_credit_balance__gte=hours
        ).update(
            time_credit_balance=
            F('time_credit_balance') - hours
        )

        if updated == 0:

            return Response(
                {
                    "error":
                    "Requester has insufficient time credits"
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Add credits to skill owner
        User.objects.filter(
            id=skill_owner.id
        ).update(
            time_credit_balance=
            F('time_credit_balance') + hours
        )

        # Update exchange status
        exchange.status = "Completed"

        exchange.save(
            update_fields=["status"]
        )

        # Update class session status
        class_session.status = "Completed"

        class_session.save(
            update_fields=["status"]
        )

        # Requester debit transaction
        TimeTransaction.objects.create(
            user=requester,
            transaction_type="Debit",
            hours=hours,
            description=
            "Completed skill exchange payment"
        )

        # Skill owner credit transaction
        TimeTransaction.objects.create(
            user=skill_owner,
            transaction_type="Credit",
            hours=hours,
            description=
            "Completed skill exchange reward"
        )

    return Response({
        "message":
            "Service completed successfully",

        "status":
            "Completed",

        "hours":
            hours
    })


# =========================================================
# CONFIRM COMPLETION CODE
# =========================================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ConfirmCompletionCodeView(request, pk):

    exchange = get_object_or_404(
        ExchangeRequest,
        pk=pk
    )

    if exchange.requester != request.user:

        return Response(
            {
                "error":
                "Only the requester can confirm."
            },
            status=status.HTTP_403_FORBIDDEN
        )

    if (
        exchange.status != "Accepted"
        or not exchange.completion_code
    ):

        return Response(
            {
                "error":
                "Completion code is not available."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    exchange.completion_requested = True

    exchange.save(
        update_fields=[
            "completion_requested"
        ]
    )

    return Response({
        "message":
            "Code confirmed successfully."
    })


# =========================================================
# CATEGORY LIST + CREATE
# =========================================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def CategoryListCreateView(request):

    if request.method == 'GET':

        categories = Category.objects.all()

        serializer = CategorySerializer(
            categories,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    if request.method == 'POST':

        if request.user.role != 'Admin':

            raise PermissionDenied(
                "Only Admin can create categories."
            )

        serializer = CategorySerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )


# =========================================================
# CATEGORY DETAIL
# =========================================================

@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def CategoryDetailView(request, pk):

    if request.user.role != 'Admin':

        raise PermissionDenied(
            "Only Admin can manage categories."
        )

    category = get_object_or_404(
        Category,
        pk=pk
    )

    if request.method == 'GET':

        serializer = CategorySerializer(
            category
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    if request.method in ['PUT', 'PATCH']:

        serializer = CategorySerializer(
            category,
            data=request.data,
            partial=request.method == 'PATCH'
        )

        serializer.is_valid(
            raise_exception=True
        )

        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    if request.method == 'DELETE':

        category.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )


# =========================================================
# CLASS SESSION LIST + CREATE
# =========================================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def ClassSessionListCreateView(request):

    if request.method == 'GET':

        sessions = ClassSession.objects.filter(
            Q(
                exchange_request__requester=request.user
            ) |
            Q(
                exchange_request__skill__user=request.user
            )
        ).distinct()

        serializer = ClassSessionSerializer(
            sessions,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    if request.method == 'POST':

        exchange_request_id = request.data.get(
            'exchange_request'
        )

        exchange_request = get_object_or_404(
            ExchangeRequest,
            id=exchange_request_id,
            skill__user=request.user,
            status='Accepted'
        )

        serializer = ClassSessionSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        serializer.save(
            exchange_request=exchange_request
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )