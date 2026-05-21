from rest_framework import serializers
from .models import Genre, Artist, Track, Playlist
from django.contrib.auth.models import User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6, style={'input_type': 'password'})

    class Meta:
        model = User
        fields = ['username', 'email', 'password']

    def validate_email(self, value):
        if not value or not str(value).strip():
            raise serializers.ValidationError('Email is required.')
        if User.objects.filter(email__iexact=value.strip()).exists():
            raise serializers.ValidationError('A user with this email already exists.')
        return value.strip()

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
        )


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']

class GenreSerializer(serializers.Serializer):
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(max_length=100)
    description = serializers.CharField(allow_null=True, required=False)

    def create(self, validated_data):
        return Genre.objects.create(**validated_data)

    def update(self, instance, validated_data):
        instance.name = validated_data.get('name', instance.name)
        instance.description = validated_data.get('description', instance.description)
        instance.save()
        return instance

class ArtistSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)

    class Meta:
        model = Artist
        fields = ['id', 'name', 'bio', 'created_by', 'created_at']


class TrackSerializer(serializers.ModelSerializer):
    artist = ArtistSerializer(read_only=True)
    artist_id = serializers.PrimaryKeyRelatedField(
        queryset=Artist.objects.all(), source='artist', write_only=True
    )
    genre = GenreSerializer(read_only=True)
    genre_id = serializers.PrimaryKeyRelatedField(
        queryset=Genre.objects.all(), source='genre', write_only=True, allow_null=True
    )
    created_by = UserSerializer(read_only=True)

    class Meta:
        model = Track
        fields = ['id', 'title', 'artist', 'artist_id', 'genre', 'genre_id',
                  'duration', 'release_date', 'audio_file', 'created_by', 'created_at']

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        request = self.context.get('request')
        if request and instance.audio_file:
            ret['audio_file'] = request.build_absolute_uri(instance.audio_file.url)
        return ret


class PlaylistSerializer(serializers.ModelSerializer):
    tracks = TrackSerializer(many=True, read_only=True)
    track_ids = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False,
    )
    created_by = UserSerializer(read_only=True)

    class Meta:
        model = Playlist
        fields = ['id', 'name', 'description', 'tracks', 'track_ids',
                  'created_by', 'created_at', 'is_public']

    def create(self, validated_data):
        track_ids = validated_data.pop('track_ids', [])
        playlist = Playlist.objects.create(**validated_data)
        if track_ids:
            playlist.tracks.set(Track.objects.filter(pk__in=track_ids))
        return playlist