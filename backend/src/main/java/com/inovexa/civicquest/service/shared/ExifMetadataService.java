package com.inovexa.civicquest.service.shared;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class ExifMetadataService {

    @Value("${app.sla.geofence-tolerance-meters:50.0}")
    private double geofenceToleranceMeters;

    public double calculateDistanceMeters(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371000;
        double latDist = Math.toRadians(lat2 - lat1);
        double lonDist = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDist / 2) * Math.sin(latDist / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDist / 2) * Math.sin(lonDist / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    public boolean isWithinGeofence(double baseLat, double baseLon, double targetLat, double targetLon) {
        double dist = calculateDistanceMeters(baseLat, baseLon, targetLat, targetLon);
        boolean pass = dist <= geofenceToleranceMeters;
        log.info("Geofence verification: distance={}m, maxAllowed={}m, result={}", dist, geofenceToleranceMeters, pass);
        return pass;
    }
}
