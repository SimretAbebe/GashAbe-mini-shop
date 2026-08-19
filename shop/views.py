from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Shop, Item, Purchase, Sale, MarketPriceObservation, PriceSuggestion
from .serializers import (
    ShopSerializer,
    ItemSerializer,
    PurchaseSerializer,
    SaleSerializer,
    MarketPriceObservationSerializer,
    PriceSuggestionSerializer,
)


class ShopViewSet(viewsets.ModelViewSet):
    queryset = Shop.objects.all()
    serializer_class = ShopSerializer
    permission_classes = [IsAuthenticated]


class ItemViewSet(viewsets.ModelViewSet):
    queryset = Item.objects.all()
    serializer_class = ItemSerializer
    permission_classes = [IsAuthenticated]


class PurchaseViewSet(viewsets.ModelViewSet):
    queryset = Purchase.objects.all()
    serializer_class = PurchaseSerializer
    permission_classes = [IsAuthenticated]


class SaleViewSet(viewsets.ModelViewSet):
    queryset = Sale.objects.all()
    serializer_class = SaleSerializer
    permission_classes = [IsAuthenticated]


class MarketPriceObservationViewSet(viewsets.ModelViewSet):
    queryset = MarketPriceObservation.objects.all()
    serializer_class = MarketPriceObservationSerializer
    permission_classes = [IsAuthenticated]


class PriceSuggestionViewSet(viewsets.ModelViewSet):
    queryset = PriceSuggestion.objects.all()
    serializer_class = PriceSuggestionSerializer
    permission_classes = [IsAuthenticated]
