from rest_framework import serializers
from .models import User,Skill,ExchangeRequest, TimeTransaction,Category,ClassSession



class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            role='Member'
        )
        return user
    
class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'role',
            'time_credit_balance'
        ]

        read_only_fields = [
            'id',
            'username',
            'email',
            'role',
            'time_credit_balance'
        ]
    
class SkillSerializer(serializers.ModelSerializer):

    owner_username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    owner_role = serializers.CharField(
        source='user.role',
        read_only=True
    )

    owner_id = serializers.SerializerMethodField()

    class Meta:
        model = Skill
        fields = [
            'id',
            'title',
            'description',
            'category',
            'status',
            'user',
            'owner_username',
            'owner_role',
            'owner_id'
        ]

        read_only_fields = [
            'user',
            'status',
            'owner_username',
            'owner_role',
            'owner_id'
        ]

    def get_owner_id(self, obj):
        prefix = {
            'Admin': 'AD',
            'Member': 'MB',
            'Verifier': 'VR'
        }

        role_prefix = prefix.get(obj.user.role, 'TB')

        return f"{role_prefix}{obj.user.id:03d}"
        
class ExchangeRequestSerializer(serializers.ModelSerializer):
    skill_title = serializers.CharField(source='skill.title', read_only=True)
    requester_username = serializers.CharField(
        source='requester.username', read_only=True
    )
    skill_owner_username = serializers.CharField(
        source='skill.user.username', read_only=True
    )
    is_sent = serializers.SerializerMethodField()

    class Meta:
        model = ExchangeRequest
        fields = '__all__'
        read_only_fields = [
            'requester', 'status', 'created_at',
            'skill_title', 'requester_username',
            'skill_owner_username', 'is_sent'
        ]

    def get_is_sent(self, obj):
        request = self.context.get('request')

        if request is None:
            return False

        return obj.requester_id == request.user.id

    def validate(self, data):
        request = self.context.get('request')
        skill = data.get('skill')
        
        
        if ExchangeRequest.objects.filter(
            requester=request.user,
            skill=skill
        ).exists():
            raise serializers.ValidationError(
                "You have already requested this skill."
            )
        return data


class ExchangeRequestUpdateSerializer(serializers.ModelSerializer):

    class Meta:
        model = ExchangeRequest
        fields = ['status']
        
class TimeTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = TimeTransaction
        fields = '__all__'
        read_only_fields = ['user', 'created_at']
        
class ChangePasswordSerializer(serializers.Serializer):

    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True)

    def validate_old_password(self, value):

        user = self.context['request'].user

        if not user.check_password(value):
            raise serializers.ValidationError(
                "Old password is incorrect."
            )

        return value

    def save(self):

        user = self.context['request'].user

        user.set_password(
            self.validated_data['new_password']
        )

        user.save()

        return user
    
class UserListSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'role',
            'time_credit_balance'
        ]
        
class AdminUserUpdateSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'first_name',
            'last_name',
            'role'
        ]
        
        

class CommonDashboardSerializer(serializers.Serializer):

    # User Information
    user_id = serializers.CharField(required=False)
    username = serializers.CharField(required=False)
    role = serializers.CharField(required=False)

    # Admin Dashboard
    total_users = serializers.IntegerField(required=False)
    total_admins = serializers.IntegerField(required=False)
    total_members = serializers.IntegerField(required=False)
    total_verifiers = serializers.IntegerField(required=False)

    total_skills = serializers.IntegerField(required=False)
    pending_skills = serializers.IntegerField(required=False)
    approved_skills = serializers.IntegerField(required=False)
    rejected_skills = serializers.IntegerField(required=False)

    total_exchange_requests = serializers.IntegerField(required=False)
    pending_exchange_requests = serializers.IntegerField(required=False)

    total_transactions = serializers.IntegerField(required=False)

    # Member Dashboard
    my_skills = serializers.IntegerField(required=False)
    my_requests = serializers.IntegerField(required=False)
    completed_requests = serializers.IntegerField(required=False)
    time_credit_balance = serializers.IntegerField(required=False)


class CategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = Category
        fields = '__all__'
        
        
class ClassSessionSerializer(serializers.ModelSerializer):

    class Meta:
        model = ClassSession
        fields = '__all__'
        read_only_fields = ['id', 'status', 'created_at']