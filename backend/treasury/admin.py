from django.contrib import admin
from .models import Transaction, EditHistory, Receipt, WithdrawalForm

admin.site.register(Transaction)
admin.site.register(EditHistory)
admin.site.register(Receipt)
admin.site.register(WithdrawalForm)

