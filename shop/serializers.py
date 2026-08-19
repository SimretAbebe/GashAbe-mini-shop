from rest_framework import serializers
from .models import Shop, Item, Purchase, Sale, MarketPriceObservation, PriceSuggestion


class ShopSerializer(serializers.ModelSerializer):
    class Meta:
        model = Shop
        fields = '__all__'


class ItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Item
        fields = '__all__'


class PurchaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Purchase
        fields = '__all__'
        read_only_fields = ['total_cost']


class SaleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sale
        fields = '__all__'
        read_only_fields = ['total_price', 'profit']


class MarketPriceObservationSerializer(serializers.ModelSerializer):
    class Meta:
        model = MarketPriceObservation
        fields = '__all__'
        read_only_fields = ['previous_price', 'direction']


class PriceSuggestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PriceSuggestion
        fields = '__all__'
