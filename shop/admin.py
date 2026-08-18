from django.contrib import admin
from .models import Shop, Item, Purchase, Sale, MarketPriceObservation, PriceSuggestion


@admin.register(Shop)
class ShopAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'owner', 'location', 'created_at')
    search_fields = ('name', 'owner', 'location')
    list_filter = ('created_at',)


@admin.register(Item)
class ItemAdmin(admin.ModelAdmin):
    list_display = ('id', 'name_en', 'name_am', 'shop', 'category', 'unit', 'current_stock', 'last_cost_price', 'created_at')
    search_fields = ('name_en', 'name_am', 'category')
    list_filter = ('category', 'shop', 'created_at')


@admin.register(Purchase)
class PurchaseAdmin(admin.ModelAdmin):
    list_display = ('id', 'item', 'quantity', 'cost_price', 'total_cost', 'distributor_name', 'date')
    search_fields = ('item__name_en', 'item__name_am', 'distributor_name')
    list_filter = ('date', 'item__shop')
    readonly_fields = ('total_cost',)


@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):
    list_display = ('id', 'item', 'quantity', 'sell_price', 'total_price', 'profit', 'date', 'recorded_by')
    search_fields = ('item__name_en', 'item__name_am', 'recorded_by')
    list_filter = ('date', 'item__shop')
    readonly_fields = ('total_price', 'profit')


@admin.register(MarketPriceObservation)
class MarketPriceObservationAdmin(admin.ModelAdmin):
    list_display = ('id', 'item', 'observed_price', 'source', 'previous_price', 'direction', 'availability', 'date')
    search_fields = ('item__name_en', 'item__name_am', 'source')
    list_filter = ('source', 'direction', 'availability', 'date')
    readonly_fields = ('previous_price', 'direction')


@admin.register(PriceSuggestion)
class PriceSuggestionAdmin(admin.ModelAdmin):
    list_display = ('id', 'item', 'cost_price_used', 'market_price_used', 'target_margin', 'suggested_price', 'method', 'date')
    search_fields = ('item__name_en', 'item__name_am', 'method')
    list_filter = ('method', 'date')
