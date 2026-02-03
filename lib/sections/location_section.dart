import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

class LocationSection extends StatelessWidget {
  const LocationSection({super.key});

  Future<void> _launchMaps() async {
    const url =
        'https://www.google.com/maps/place/Esta%C3%A7%C3%A3o+Galileia/@-20.3242378,-54.5811462,18z/data=!4m6!3m5!1s0x9486c36f3d4e43c7:0x19b087ad7a869f9e!8m2!3d-20.3242378!4d-54.5811462!16s%2Fg%2F11cs4ky9yt?entry=ttu&g_ep=EgoyMDI2MDExMy4wIKXMDSoASAFQAw%3D%3D';
    if (!await launchUrl(
      Uri.parse(url),
      mode: LaunchMode.externalApplication,
    )) {
      throw Exception('Could not launch $url');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      color: const Color(0xFFFAF9F6),
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 80),
      child: Column(
        children: [
          Text(
            "O Local",
            style: Theme.of(context).textTheme.displayMedium,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 40),
          LayoutBuilder(
            builder: (context, constraints) {
              final isMobile = constraints.maxWidth < 800;

              if (isMobile) {
                return Column(
                  children: [
                    // Mobile Layout: Stacked Images
                    _ImageTile(
                      imagePath: 'assets/images/galileia_1.png',
                      height: 200,
                    ),
                    const SizedBox(height: 10),
                    _ImageTile(
                      imagePath: 'assets/images/galileia_2.png',
                      height: 200,
                    ),
                    const SizedBox(height: 10),
                    _ImageTile(
                      imagePath: 'assets/images/galileia_3.png',
                      height: 200,
                    ),
                    const SizedBox(height: 20),
                    _LocationCard(onMapTap: _launchMaps),
                  ],
                );
              }

              // Desktop Layout
              return SizedBox(
                height: 600,
                child: Stack(
                  children: [
                    Row(
                      children: [
                        Expanded(
                          flex: 2,
                          child: Column(
                            children: [
                              Expanded(
                                child: _ImageTile(
                                  imagePath: 'assets/images/galileia_1.png',
                                ),
                              ),
                              const SizedBox(height: 10),
                              Expanded(
                                child: _ImageTile(
                                  imagePath: 'assets/images/galileia_4.png',
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          flex: 3,
                          child: _ImageTile(
                            imagePath: 'assets/images/galileia_2.png',
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          flex: 2,
                          child: Column(
                            children: [
                              Expanded(
                                child: _ImageTile(
                                  imagePath: 'assets/images/galileia_3.png',
                                ),
                              ),
                              const SizedBox(height: 10),
                              Expanded(
                                child: _ImageTile(
                                  imagePath: 'assets/images/galileia_5.png',
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    Center(child: _LocationCard(onMapTap: _launchMaps)),
                  ],
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}

class _LocationCard extends StatelessWidget {
  final VoidCallback onMapTap;

  const _LocationCard({required this.onMapTap});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(40),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.9),
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.2),
            blurRadius: 20,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            "Estação Galileia",
            style: Theme.of(context).textTheme.displaySmall?.copyWith(
              color: const Color(0xFFD4AF37),
              fontWeight: FontWeight.bold,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 10),
          Text(
            "O cenário perfeito para o nosso sim.",
            style: Theme.of(context).textTheme.bodyLarge,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 30),
          ElevatedButton.icon(
            onPressed: onMapTap,
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFFD4AF37),
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
              textStyle: Theme.of(context).textTheme.labelLarge?.copyWith(
                fontSize: 16,
                fontWeight: FontWeight.bold,
              ),
            ),
            icon: const Icon(Icons.map),
            label: const Text("VER NO MAPA"),
          ),
        ],
      ),
    );
  }
}

class _ImageTile extends StatelessWidget {
  final String imagePath;
  final double? height;

  const _ImageTile({required this.imagePath, this.height});

  @override
  Widget build(BuildContext context) {
    return Container(
      height: height,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12),
        image: DecorationImage(image: AssetImage(imagePath), fit: BoxFit.cover),
      ),
    );
  }
}
