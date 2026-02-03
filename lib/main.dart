import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:site_casamento/sections/gifts_section.dart';
import 'package:site_casamento/sections/hero_section.dart';
import 'package:site_casamento/sections/rsvp_section.dart';
import 'package:site_casamento/sections/story_section.dart';
import 'package:site_casamento/sections/location_section.dart';
import 'package:site_casamento/widgets/top_navigation_bar.dart';
import 'package:site_casamento/sections/countdown_section.dart';
import 'package:site_casamento/sections/guestbook_section.dart';

import 'package:site_casamento/pages/save_the_date_page.dart';

void main() {
  runApp(const WeddingApp());
}

class WeddingApp extends StatelessWidget {
  const WeddingApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Rafaela & Lucas Liz',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFD4AF37), // Soft Gold
          primary: const Color(0xFFD4AF37),
          secondary: const Color(0xFFFFD1DC), // Blush Pink
          surface: Colors.white,
        ),
        useMaterial3: true,
        textTheme: TextTheme(
          displayLarge: GoogleFonts.cormorantGaramond(
            fontSize: 72,
            fontWeight: FontWeight.w300,
            color: Colors.black87,
          ),
          displayMedium: GoogleFonts.cormorantGaramond(
            fontSize: 48,
            fontWeight: FontWeight.w300,
            color: Colors.black87,
          ),
          headlineSmall: GoogleFonts.montserrat(
            fontSize: 24,
            fontWeight: FontWeight.w300,
            color: Colors.black54,
          ),
          bodyLarge: GoogleFonts.montserrat(
            fontSize: 16,
            height: 1.6,
            color: Colors.black87,
          ),
          labelLarge: GoogleFonts.montserrat(
            fontSize: 14,
            fontWeight: FontWeight.w500,
            color: Colors.black87,
          ),
        ),
      ),
      initialRoute: '/',
      routes: {
        '/': (context) => const WeddingHomePage(),
        '/save-the-date': (context) => const SaveTheDatePage(),
      },
    );
  }
}

class WeddingHomePage extends StatefulWidget {
  const WeddingHomePage({super.key});

  @override
  State<WeddingHomePage> createState() => _WeddingHomePageState();
}

class _WeddingHomePageState extends State<WeddingHomePage> {
  final ScrollController _scrollController = ScrollController();
  bool _showBackToTopButton = false;

  final GlobalKey _pagesKey = GlobalKey();
  final GlobalKey _giftsKey = GlobalKey();
  final GlobalKey _rsvpKey = GlobalKey();
  final GlobalKey _locationKey = GlobalKey();

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(() {
      setState(() {
        _showBackToTopButton = _scrollController.offset >= 400;
      });
    });

    // Check for scroll request
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final args = ModalRoute.of(context)?.settings.arguments;
      if (args != null && args is Map && args['section'] != null) {
        _handleSectionScroll(args['section']);
      }
    });
  }

  void _handleSectionScroll(String section) {
    GlobalKey? targetKey;
    switch (section) {
      case 'pages':
        targetKey = _pagesKey;
        break;
      case 'gifts':
        targetKey = _giftsKey;
        break;
      case 'rsvp':
        targetKey = _rsvpKey;
        break;
      case 'location':
        targetKey = _locationKey;
        break;
    }

    if (targetKey != null) {
      // Small delay to ensure widget layout
      Future.delayed(const Duration(milliseconds: 500), () {
        _scrollToSection(targetKey!);
      });
    }
  }

  void _scrollToSection(GlobalKey key) {
    final context = key.currentContext;
    if (context != null) {
      Scrollable.ensureVisible(
        context,
        duration: const Duration(milliseconds: 800),
        curve: Curves.easeInOutCubic,
      );
    }
  }

  void _scrollToTop() {
    _scrollController.animateTo(
      0,
      duration: const Duration(milliseconds: 800),
      curve: Curves.easeInOutCubic,
    );
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      floatingActionButton: _showBackToTopButton
          ? FloatingActionButton(
              onPressed: _scrollToTop,
              backgroundColor: const Color(0xFFD4AF37),
              child: const Icon(Icons.arrow_upward, color: Colors.white),
            )
          : null,
      body: Stack(
        children: [
          SingleChildScrollView(
            controller: _scrollController,
            child: Column(
              children: [
                const HeroSection(),
                const CountdownSection(),
                StorySection(key: _pagesKey),
                GiftsSection(key: _giftsKey),
                RsvpSection(key: _rsvpKey),
                LocationSection(key: _locationKey),
                const GuestbookSection(),
                // Footer padding
                const SizedBox(height: 100),
              ],
            ),
          ),
          Positioned(
            top: 0,
            left: 0,
            right: 0,
            child: TopNavigationBar(
              onHomeTap: _scrollToTop,
              onGiftsTap: () => _scrollToSection(_giftsKey),
              onRsvpTap: () => _scrollToSection(_rsvpKey),
              onLocationTap: () => _scrollToSection(_locationKey),
            ),
          ),
        ],
      ),
    );
  }
}
