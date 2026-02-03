import 'dart:async';
import 'package:flutter/material.dart';

class HeroSection extends StatefulWidget {
  const HeroSection({super.key});

  @override
  State<HeroSection> createState() => _HeroSectionState();
}

class _HeroSectionState extends State<HeroSection> {
  final PageController _pageController = PageController();
  int _currentPage = 0;
  Timer? _timer;

  // List of images from assets/images/carrousel
  // Grouped into sets for the collage slides
  final List<List<String>> _imageGroups = [
    [
      'assets/images/carrousel/048C41CE-7EC8-4C71-BA29-A3393D624508.JPG',
      'assets/images/carrousel/16009447-D6C2-462D-B872-E90C6ABB3C4A.JPG',
      'assets/images/carrousel/20250204_192647.jpg',
    ],
    [
      'assets/images/carrousel/8930BA04-6DFF-49E6-9CBB-EC1BC52ABB8B.JPG',
      'assets/images/carrousel/IMG-20240803-WA0032.jpg',
      'assets/images/carrousel/IMG-20241215-WA0018.jpg',
    ],
    [
      'assets/images/carrousel/IMG-20250101-WA0044.jpg',
      'assets/images/carrousel/IMG-20250111-WA0016.jpg',
      'assets/images/carrousel/IMG-20250204-WA0035.jpg',
    ],
    [
      'assets/images/carrousel/IMG-20250204-WA0065.jpg',
      'assets/images/carrousel/IMG-20250204-WA0077.jpg',
      'assets/images/carrousel/IMG-20250204-WA0078.jpg',
    ],
    [
      'assets/images/carrousel/IMG-20250304-WA0041.jpg',
      'assets/images/carrousel/IMG-20250505-WA0075.jpg',
      'assets/images/carrousel/IMG-20250505-WA0077.jpg',
    ],
    [
      'assets/images/carrousel/IMG-20250505-WA0083.jpg',
      'assets/images/carrousel/IMG-20250505-WA0098.jpg',
      'assets/images/carrousel/IMG-20250505-WA0099.jpg',
    ],
    [
      'assets/images/carrousel/IMG-20250505-WA0107.jpg',
      'assets/images/carrousel/IMG-20250505-WA0137.jpg',
      'assets/images/carrousel/IMG-20250505-WA0144.jpg',
    ],
    [
      'assets/images/carrousel/IMG-20250505-WA0145.jpg',
      'assets/images/carrousel/IMG-20250505-WA0192.jpg',
      'assets/images/carrousel/IMG_20240203_091833.jpg',
      'assets/images/carrousel/IMG_20241012_213057_868.webp',
    ],
  ];

  @override
  void initState() {
    super.initState();
    _startAutoPlay();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();

    // Determine optimal cache width based on screen size
    final screenWidth = MediaQuery.of(context).size.width;
    final isMobile = screenWidth < 800;
    // Cap at 1920 for desktop (usually enough for background even on 4K)
    // and 800 for mobile to save huge amounts of RAM
    final int cacheWidth = isMobile ? 800 : 1920;

    // Precache first groups initially with resized dimensions
    for (var i = 0; i < 2 && i < _imageGroups.length; i++) {
      for (var imagePath in _imageGroups[i]) {
        precacheImage(
          ResizeImage(AssetImage(imagePath), width: cacheWidth),
          context,
        );
      }
    }
  }

  void _startAutoPlay() {
    _timer = Timer.periodic(const Duration(seconds: 5), (timer) {
      if (_pageController.hasClients) {
        int next = _currentPage + 1;
        if (next >= _imageGroups.length) {
          next = 0;
        }
        _pageController.animateToPage(
          next,
          duration: const Duration(milliseconds: 1000),
          curve: Curves.easeInOutCubicEmphasized,
        );
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final screenHeight = MediaQuery.of(context).size.height;
    final isMobile = MediaQuery.of(context).size.width < 800;

    // Simulating "Hero" height - almost full screen but leaving space for potential navbar if needed
    // or use strict full screen
    final height = isMobile ? screenHeight * 0.8 : screenHeight * 0.95;

    return SizedBox(
      height: height,
      width: double.infinity,
      child: Stack(
        children: [
          // 1. Animated Carousel Layer
          Positioned.fill(
            child: PageView.builder(
              controller: _pageController,
              onPageChanged: (index) {
                setState(() {
                  _currentPage = index;
                });
                // Precache next page images
                int nextIndex = (index + 1) % _imageGroups.length;
                for (var image in _imageGroups[nextIndex]) {
                  precacheImage(AssetImage(image), context);
                }
              },
              itemCount: _imageGroups.length,
              itemBuilder: (context, index) {
                final images = _imageGroups[index];
                final variant = index % 3;

                return AnimatedBuilder(
                  animation: _pageController,
                  builder: (context, child) {
                    return Padding(
                      // Less padding than the gallery section to feel more like a background
                      padding: const EdgeInsets.all(4),
                      child: _buildCollage(context, images, variant, isMobile),
                    );
                  },
                );
              },
            ),
          ),

          // 2. Gradient Overlay for Readability
          Container(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [
                  Colors.black.withValues(alpha: 0.3),
                  Colors.transparent,
                  Colors.black.withValues(alpha: 0.4),
                ],
              ),
            ),
          ),

          // 3. Text Content Layer (Centered)
          Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  "Rafaela & Lucas Liz",
                  style: Theme.of(context).textTheme.displayLarge?.copyWith(
                    color: Colors.white,
                    fontWeight: FontWeight.w300,
                    // Use shadows to ensure readability over any image
                    shadows: [
                      Shadow(
                        blurRadius: 10.0,
                        color: Colors.black.withValues(alpha: 0.5),
                        offset: const Offset(0, 2.0),
                      ),
                    ],
                  ),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 20),
                Text(
                  "22 de Agosto de 2026",
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    color: Colors.white,
                    letterSpacing: 2.0,
                    shadows: [
                      Shadow(
                        blurRadius: 10.0,
                        color: Colors.black.withValues(alpha: 0.5),
                        offset: const Offset(0, 2.0),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // Optional: Indicators at the bottom for hero interactivity feel
          Positioned(
            bottom: 30,
            left: 0,
            right: 0,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(_imageGroups.length, (index) {
                return AnimatedContainer(
                  duration: const Duration(milliseconds: 300),
                  margin: const EdgeInsets.symmetric(horizontal: 4),
                  width: _currentPage == index ? 24 : 8,
                  height: 4, // Thinner for hero
                  decoration: BoxDecoration(
                    color: _currentPage == index
                        ? Colors.white
                        : Colors.white.withValues(alpha: 0.4),
                    borderRadius: BorderRadius.circular(2),
                  ),
                );
              }),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCollage(
    BuildContext context,
    List<String> images,
    int variant,
    bool isMobile,
  ) {
    // Determine optimal cache width
    // Re-calculating here is cheap; ensures responsiveness
    final int cacheWidth = isMobile ? 800 : 1920;

    if (images.isEmpty) return const SizedBox();
    if (images.length < 3) {
      return _GalleryItem(imagePath: images.first, cacheWidth: cacheWidth);
    }

    if (isMobile) {
      return _buildMobileLayout(images, variant, cacheWidth);
    }

    switch (variant) {
      case 0: // Large Left
        return Row(
          children: [
            Expanded(
              flex: 3,
              child: _GalleryItem(imagePath: images[0], cacheWidth: cacheWidth),
            ),
            const SizedBox(width: 4),
            Expanded(
              flex: 2,
              child: Column(
                children: [
                  Expanded(
                    child: _GalleryItem(
                      imagePath: images[1],
                      cacheWidth: (cacheWidth / 2).round(),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Expanded(
                    child: _GalleryItem(
                      imagePath: images[2],
                      cacheWidth: (cacheWidth / 2).round(),
                    ),
                  ),
                ],
              ),
            ),
          ],
        );
      case 1: // Large Right
        return Row(
          children: [
            Expanded(
              flex: 2,
              child: Column(
                children: [
                  Expanded(
                    child: _GalleryItem(
                      imagePath: images[0],
                      cacheWidth: (cacheWidth / 2).round(),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Expanded(
                    child: _GalleryItem(
                      imagePath: images[1],
                      cacheWidth: (cacheWidth / 2).round(),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 4),
            Expanded(
              flex: 3,
              child: _GalleryItem(imagePath: images[2], cacheWidth: cacheWidth),
            ),
          ],
        );
      default: // Mosaic
        return Row(
          children: [
            Expanded(
              child: _GalleryItem(
                imagePath: images[0],
                cacheWidth: (cacheWidth / 3).round(),
              ),
            ),
            const SizedBox(width: 4),
            Expanded(
              child: _GalleryItem(
                imagePath: images[1],
                cacheWidth: (cacheWidth / 3).round(),
              ),
            ),
            const SizedBox(width: 4),
            Expanded(
              child: _GalleryItem(
                imagePath: images[2],
                cacheWidth: (cacheWidth / 3).round(),
              ),
            ),
          ],
        );
    }
  }

  Widget _buildMobileLayout(List<String> images, int variant, int cacheWidth) {
    // Tighter spacing for hero feel
    if (variant == 0) {
      return Column(
        children: [
          Expanded(
            flex: 2,
            child: _GalleryItem(imagePath: images[0], cacheWidth: cacheWidth),
          ),
          const SizedBox(height: 4),
          Expanded(
            flex: 1,
            child: Row(
              children: [
                Expanded(
                  child: _GalleryItem(
                    imagePath: images[1],
                    cacheWidth: (cacheWidth / 2).round(),
                  ),
                ),
                const SizedBox(width: 4),
                Expanded(
                  child: _GalleryItem(
                    imagePath: images[2],
                    cacheWidth: (cacheWidth / 2).round(),
                  ),
                ),
              ],
            ),
          ),
        ],
      );
    } else if (variant == 1) {
      return Column(
        children: [
          Expanded(
            flex: 1,
            child: Row(
              children: [
                Expanded(
                  child: _GalleryItem(
                    imagePath: images[1],
                    cacheWidth: (cacheWidth / 2).round(),
                  ),
                ),
                const SizedBox(width: 4),
                Expanded(
                  child: _GalleryItem(
                    imagePath: images[2],
                    cacheWidth: (cacheWidth / 2).round(),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 4),
          Expanded(
            flex: 2,
            child: _GalleryItem(imagePath: images[0], cacheWidth: cacheWidth),
          ),
        ],
      );
    } else {
      return Column(
        children: [
          Expanded(
            flex: 3,
            child: _GalleryItem(imagePath: images[0], cacheWidth: cacheWidth),
          ),
          const SizedBox(height: 4),
          Expanded(
            flex: 2,
            child: _GalleryItem(imagePath: images[1], cacheWidth: cacheWidth),
          ),
          const SizedBox(height: 4),
          Expanded(
            flex: 3,
            child: _GalleryItem(imagePath: images[2], cacheWidth: cacheWidth),
          ),
        ],
      );
    }
  }
}

class _GalleryItem extends StatelessWidget {
  final String imagePath;
  final int? cacheWidth;

  const _GalleryItem({required this.imagePath, this.cacheWidth});

  @override
  Widget build(BuildContext context) {
    // Removed rounded corners/shadows for a cleaner full-screen background look
    // Or keep slight rounding if desired. Let's keep it sharp for the "Matrix" feel or very subtle.
    return Container(
      decoration: BoxDecoration(
        color: Colors.black26,
        // borderRadius: BorderRadius.circular(4),
      ),
      clipBehavior: Clip.antiAlias,
      child: Stack(
        fit: StackFit.expand,
        children: [
          Image.asset(imagePath, fit: BoxFit.cover, cacheWidth: cacheWidth),
          Container(
            color: Colors.black.withValues(alpha: 0.1), // Unified dimming
          ),
        ],
      ),
    );
  }
}
