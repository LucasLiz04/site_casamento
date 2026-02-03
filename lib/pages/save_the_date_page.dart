import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class SaveTheDatePage extends StatelessWidget {
  const SaveTheDatePage({super.key});

  @override
  Widget build(BuildContext context) {
    // Determine screen size for responsiveness
    final size = MediaQuery.of(context).size;
    final isMobile = size.width < 900;

    return Scaffold(
      backgroundColor: const Color(0xFFFAF9F6), // Off-white background
      body: Stack(
        children: [
          SingleChildScrollView(
            child: Column(
              children: [
                const SizedBox(height: 100), // Space for Navbar

                if (isMobile)
                  _buildMobileLayout(context)
                else
                  _buildDesktopLayout(context, size),

                const SizedBox(height: 100),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDesktopLayout(BuildContext context, Size size) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 40.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center, // Vertically center
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          // Left Side: Typography
          Expanded(
            flex: 2,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text("SAVE", style: _getTypographyStyle(context)),
                Text("THE", style: _getTypographyStyle(context)),
                Text("DATES", style: _getTypographyStyle(context)),
                const SizedBox(height: 10),
                Text(
                  "22.08.2026",
                  style: _getTypographyStyle(context).copyWith(
                    fontSize: 48,
                    letterSpacing: 2.0,
                    fontWeight: FontWeight.w400,
                  ),
                ),
                const SizedBox(height: 60),
                _buildVinylRecordDecoration(),
              ],
            ),
          ),
          // Right Side: Images with Timeline
          Expanded(
            flex: 3,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                _buildTimelineItem(
                  context,
                  imagePath:
                      'assets/images/carrousel/048C41CE-7EC8-4C71-BA29-A3393D624508.JPG',
                ),
                _buildTimelineItem(
                  context,
                  imagePath: 'assets/images/carrousel/IMG-20241215-WA0018.jpg',
                  isCenter: true,
                ),
                _buildTimelineItem(
                  context,
                  imagePath: 'assets/images/carrousel/IMG-20250204-WA0035.jpg',
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMobileLayout(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20.0),
      child: Column(
        children: [
          Text(
            "SAVE THE DATES",
            style: _getTypographyStyle(context).copyWith(fontSize: 48),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 20),
          Text(
            "22.08.2026",
            style: _getTypographyStyle(context).copyWith(
              fontSize: 32,
              letterSpacing: 2.0,
              fontWeight: FontWeight.w400,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 40),
          _buildTimelineItem(
            context,
            imagePath:
                'assets/images/carrousel/048C41CE-7EC8-4C71-BA29-A3393D624508.JPG',
          ),
          const SizedBox(height: 40),
          _buildTimelineItem(
            context,
            imagePath: 'assets/images/carrousel/IMG-20241215-WA0018.jpg',
          ),
          const SizedBox(height: 40),
          _buildTimelineItem(
            context,
            imagePath: 'assets/images/carrousel/IMG-20250204-WA0035.jpg',
          ),
        ],
      ),
    );
  }

  Widget _buildTimelineItem(
    BuildContext context, {
    required String imagePath,
    bool isCenter = false,
  }) {
    // Arch shape dimensions
    const double width = 200;
    const double height = 300;

    return Column(
      children: [
        if (isCenter) const SizedBox(height: 40), // Stagger effect
        SizedBox(
          width: width,
          height: height,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(100), // Full pill/stadium shape
            child: ColorFiltered(
              colorFilter: const ColorFilter.mode(
                Colors.grey,
                BlendMode.saturation,
              ),
              child: Image.asset(imagePath, fit: BoxFit.cover),
            ),
          ),
        ),
      ],
    );
  }

  TextStyle _getTypographyStyle(BuildContext context) {
    return GoogleFonts.cormorantGaramond(
      fontSize: 100, // Large font
      height: 0.9,
      fontWeight: FontWeight.w300,
      color: Colors.black87, // Or a very dark grey
    );
  }

  Widget _buildVinylRecordDecoration() {
    // Simple decoration to match "YOU ARE INVITED" circle in ref
    return Container(
      width: 100,
      height: 100,
      decoration: BoxDecoration(
        color: const Color(0xFFFAF9F6),
        shape: BoxShape.circle,
        border: Border.all(color: Colors.grey.withValues(alpha: 0.2)),
      ),
      child: Center(
        child: Text(
          "VOCÊ\nFOI\nCONVIDADO",
          textAlign: TextAlign.center,
          style: GoogleFonts.montserrat(
            fontSize: 10,
            letterSpacing: 2,
            color: Colors.grey,
          ),
        ),
      ),
    );
  }
}
