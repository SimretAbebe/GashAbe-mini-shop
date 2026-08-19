from datetime import timedelta
from django.utils import timezone
from django.db.models import Sum
from django.db.models.functions import TruncDate
from rest_framework import viewsets
from rest_framework.views import APIView
from rest_framework.response import Response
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


class DashboardSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = timezone.now().date()

        # Today's sales metrics
        today_sales = Sale.objects.filter(date=today)
        today_stats = today_sales.aggregate(
            total_profit=Sum('profit'),
            total_items=Sum('quantity')
        )

        today_profit_val = today_stats['total_profit']
        today_profit_str = f"{today_profit_val:.2f}" if today_profit_val is not None else "0.00"
        today_items_sold = today_stats['total_items'] or 0

        # Low stock count (threshold <= 5)
        low_stock_count = Item.objects.filter(current_stock__lte=5).count()

        # Past 7 days (excluding today)
        start_date = today - timedelta(days=7)
        past_sales = Sale.objects.filter(date__gte=start_date, date__lt=today)

        past_days_qs = (
            past_sales
            .annotate(sale_date=TruncDate('date'))
            .values('sale_date')
            .annotate(
                items_sold=Sum('quantity'),
                total_profit=Sum('profit')
            )
            .order_by('-sale_date')
        )

        past_days = []
        for entry in past_days_qs:
            profit_val = entry['total_profit']
            profit_str = f"{profit_val:.2f}" if profit_val is not None else "0.00"
            date_str = entry['sale_date'].strftime('%Y-%m-%d') if entry['sale_date'] else ""
            past_days.append({
                "date": date_str,
                "items_sold": entry['items_sold'] or 0,
                "total_profit": profit_str
            })

        return Response({
            "today_profit": today_profit_str,
            "today_items_sold": today_items_sold,
            "low_stock_count": low_stock_count,
            "past_days": past_days
        })
