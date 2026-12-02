from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User,Skill,ExchangeRequest,TimeTransaction


admin.site.register(User, UserAdmin)
admin.site.register(Skill)
admin.site.register(ExchangeRequest)
admin.site.register(TimeTransaction)