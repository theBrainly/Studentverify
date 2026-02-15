const EARTH_RADIUS_METERS = 6_371_000;

function toRadians(deg) {
    return (deg * Math.PI) / 180;
}

/**
 * Calculate distance between two GPS coordinates using the Haversine formula.
 * @returns {number} Distance in meters
 */
function haversineDistance(lat1, lon1, lat2, lon2) {
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return EARTH_RADIUS_METERS * c;
}

/**
 * Check if a student's coordinates are within the allowed radius of a classroom.
 * @param {{ latitude: number, longitude: number }} studentCoords
 * @param {{ latitude: number, longitude: number, radius: number }} classCoords
 * @returns {{ withinRadius: boolean, distance: number }}
 */
function checkProximity(studentCoords, classCoords) {
    const distance = haversineDistance(
        studentCoords.latitude,
        studentCoords.longitude,
        classCoords.latitude,
        classCoords.longitude
    );

    return {
        withinRadius: distance <= classCoords.radius,
        distance: Math.round(distance),
    };
}

module.exports = { haversineDistance, checkProximity };
