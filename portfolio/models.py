from django.db import models


class ContactMessage(models.Model):
    """A message sent through the portfolio contact form."""

    name = models.CharField(max_length=120)
    email = models.EmailField()
    project_type = models.CharField(max_length=120, blank=True)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} <{self.email}> - {self.created_at:%d %b %Y}"
