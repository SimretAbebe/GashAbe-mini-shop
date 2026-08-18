from decimal import Decimal
from django.db import models
from django.utils import timezone


class Shop(models.Model):
    name = models.CharField(max_length=255)
    owner = models.CharField(max_length=255)
    location = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Item(models.Model):
    shop = models.ForeignKey(Shop, on_delete=models.CASCADE, related_name='items')
    name_am = models.CharField(max_length=255, verbose_name="Amharic Name")
    name_en = models.CharField(max_length=255, verbose_name="English Name")
    category = models.CharField(max_length=100)
    unit = models.CharField(max_length=50)
    current_stock = models.IntegerField(default=0)
    last_cost_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name_en} ({self.name_am})"


class Purchase(models.Model):
    item = models.ForeignKey(Item, on_delete=models.CASCADE, related_name='purchases')
    quantity = models.IntegerField()
    cost_price = models.DecimalField(max_digits=12, decimal_places=2)
    total_cost = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    distributor_name = models.CharField(max_length=255, null=True, blank=True)
    date = models.DateField(default=timezone.now)

    def save(self, *args, **kwargs):
        if self.quantity is not None and self.cost_price is not None:
            self.total_cost = Decimal(self.quantity) * Decimal(str(self.cost_price))
        super().save(*args, **kwargs)
        if self.item:
            self.item.last_cost_price = self.cost_price
            self.item.save(update_fields=['last_cost_price'])

    def __str__(self):
        return f"Purchase #{self.pk or 'New'} - {self.item}"


class Sale(models.Model):
    item = models.ForeignKey(Item, on_delete=models.CASCADE, related_name='sales')
    quantity = models.IntegerField()
    sell_price = models.DecimalField(max_digits=12, decimal_places=2)
    total_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    profit = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    date = models.DateField(default=timezone.now)
    recorded_by = models.CharField(max_length=255, null=True, blank=True)

    def save(self, *args, **kwargs):
        if self.quantity is not None and self.sell_price is not None:
            qty = Decimal(self.quantity)
            sell_p = Decimal(str(self.sell_price))
            self.total_price = qty * sell_p
            last_cost = Decimal(str(self.item.last_cost_price)) if (self.item and self.item.last_cost_price is not None) else Decimal('0.00')
            self.profit = qty * (sell_p - last_cost)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Sale #{self.pk or 'New'} - {self.item}"


class MarketPriceObservation(models.Model):
    SOURCE_CHOICES = [
        ('self', 'Self'),
        ('peer', 'Peer'),
    ]
    DIRECTION_CHOICES = [
        ('up', 'Up'),
        ('down', 'Down'),
        ('same', 'Same'),
    ]
    AVAILABILITY_CHOICES = [
        ('available', 'Available'),
        ('scarce', 'Scarce'),
        ('disappeared', 'Disappeared'),
    ]

    item = models.ForeignKey(Item, on_delete=models.CASCADE, related_name='market_observations')
    observed_price = models.DecimalField(max_digits=12, decimal_places=2)
    source = models.CharField(max_length=10, choices=SOURCE_CHOICES)
    previous_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    direction = models.CharField(max_length=10, choices=DIRECTION_CHOICES, blank=True)
    availability = models.CharField(max_length=20, choices=AVAILABILITY_CHOICES, default='available')
    date = models.DateField(default=timezone.now)

    def save(self, *args, **kwargs):
        if self.item:
            query = MarketPriceObservation.objects.filter(item=self.item)
            if self.pk:
                query = query.exclude(pk=self.pk)
            last_obs = query.order_by('-date', '-id').first()
            if last_obs and last_obs.observed_price is not None:
                self.previous_price = last_obs.observed_price
            else:
                self.previous_price = None

        if self.previous_price is not None and self.observed_price is not None:
            obs = Decimal(str(self.observed_price))
            prev = Decimal(str(self.previous_price))
            if obs > prev:
                self.direction = 'up'
            elif obs < prev:
                self.direction = 'down'
            else:
                self.direction = 'same'
        else:
            self.direction = 'same'

        super().save(*args, **kwargs)

    def __str__(self):
        return f"Observation #{self.pk or 'New'} - {self.item} ({self.observed_price})"


class PriceSuggestion(models.Model):
    METHOD_CHOICES = [
        ('rule_based', 'Rule Based'),
        ('ml', 'ML'),
    ]

    item = models.ForeignKey(Item, on_delete=models.CASCADE, related_name='price_suggestions')
    cost_price_used = models.DecimalField(max_digits=12, decimal_places=2)
    market_price_used = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    target_margin = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    suggested_price = models.DecimalField(max_digits=12, decimal_places=2)
    method = models.CharField(max_length=20, choices=METHOD_CHOICES)
    date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Suggestion #{self.pk or 'New'} - {self.item} ({self.suggested_price})"
