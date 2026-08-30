def get_regional_satellite_photo(lat: float, lon: float) -> str:
    """
    Matches latitude and longitude coordinates to the appropriate regional 
    SAR satellite photo from the database's Regional Photo Bank.
    """
    # Gulf of Mexico (Lat 20-32, Lon -98 to -80)
    if 20.0 <= lat <= 32.0 and -98.0 <= lon <= -80.0:
        return "/previews/spill_1.png"

    # Mauritius / Indian Ocean (Lat -25 to -15, Lon 50 to 65)
    if -25.0 <= lat <= -15.0 and 50.0 <= lon <= 65.0:
        return "/previews/spill_2.png"

    # Strait of Malacca (Lat 1 to 6, Lon 99 to 106)
    if 1.0 <= lat <= 6.0 and 99.0 <= lon <= 106.0:
        return "/previews/spill_3.png"

    # North Sea (Lat 50 to 62, Lon 0 to 10)
    if 50.0 <= lat <= 62.0 and 0.0 <= lon <= 10.0:
        return "/previews/spill_4.png"

    # Peruvian Coast / South Pacific (Lat -16 to -8, Lon -85 to -70)
    if -16.0 <= lat <= -8.0 and -85.0 <= lon <= -70.0:
        return "/previews/spill_5.png"

    # Arabian Sea / Persian Gulf (Lat 12 to 30, Lon 50 to 75)
    if 12.0 <= lat <= 30.0 and 50.0 <= lon <= 75.0:
        return "/previews/arabian_sea.png"

    # Default ocean regional SAR image
    return "/previews/spill_1.png"
