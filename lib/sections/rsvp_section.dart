import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

class RsvpSection extends StatelessWidget {
  const RsvpSection({super.key});

  Future<void> _launchUrl(String urlString) async {
    final Uri url = Uri.parse(urlString);
    if (!await launchUrl(url, mode: LaunchMode.externalApplication)) {
      throw Exception('Could not launch $url');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 80),
      color: Colors.white,
      width: double.infinity,
      child: Column(
        children: [
          Text(
            "Confirmar Presença",
            style: Theme.of(context).textTheme.displayMedium,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 40),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                "Por favor, confirme sua presença até o dia ",
                style: Theme.of(context).textTheme.bodyLarge,
                textAlign: TextAlign.center,
              ),
              Text(
                "22 de Julho.",
                style: Theme.of(
                  context,
                ).textTheme.bodyLarge!.copyWith(fontWeight: FontWeight.bold),
                textAlign: TextAlign.center,
              ),
            ],
          ),
          const SizedBox(height: 60),
          Wrap(
            spacing: 40,
            runSpacing: 40,
            alignment: WrapAlignment.center,
            children: [
              _RsvpCard(
                imagePath: 'assets/images/rsvp_icon.png',
                onTap: () => _launchUrl(
                  'https://www.andressaqueirozeventos.com.br/confirmarPresenca.php?p=preencher&idEvento=319',
                ),
                label: 'Site',
                buttonText: 'CONFIRMAR',
              ),
              _RsvpCard(
                imagePath: 'assets/images/whatsapp_logo.png',
                onTap: () => _launchUrl('https://wa.me/5567991766970'),
                label: 'WhatsApp',
                buttonText: 'ENVIAR MENSAGEM',
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _RsvpCard extends StatefulWidget {
  final String? imagePath;
  final IconData? icon;
  final VoidCallback onTap;
  final String label;
  final String buttonText;

  const _RsvpCard({
    this.imagePath,
    this.icon,
    required this.onTap,
    required this.label,
    required this.buttonText,
  }) : assert(imagePath != null || icon != null);

  @override
  State<_RsvpCard> createState() => _RsvpCardState();
}

class _RsvpCardState extends State<_RsvpCard> {
  bool _isHovering = false;

  @override
  Widget build(BuildContext context) {
    return MouseRegion(
      cursor: SystemMouseCursors.click,
      onEnter: (_) => setState(() => _isHovering = true),
      onExit: (_) => setState(() => _isHovering = false),
      child: GestureDetector(
        onTap: widget.onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          curve: Curves.easeInOut,
          width: 300,
          height: 380,
          transform: Matrix4.diagonal3Values(
            _isHovering ? 1.05 : 1.0,
            _isHovering ? 1.05 : 1.0,
            1.0,
          ),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(20),
            boxShadow: [
              BoxShadow(
                color: const Color(
                  0xFFD4AF37,
                ).withValues(alpha: _isHovering ? 0.2 : 0.05),
                blurRadius: _isHovering ? 20 : 10,
                offset: const Offset(0, 10),
              ),
            ],
            border: Border.all(
              color: _isHovering
                  ? const Color(0xFFD4AF37)
                  : const Color(0xFFD4AF37).withValues(alpha: 0.3),
              width: 1.5,
            ),
          ),
          child: Column(
            children: [
              Expanded(
                flex: 3,
                child: Padding(
                  padding: const EdgeInsets.all(32.0),
                  child: widget.imagePath != null
                      ? Image.asset(widget.imagePath!, fit: BoxFit.contain)
                      : Icon(
                          widget.icon,
                          size: 80,
                          color: const Color(0xFFD4AF37),
                        ),
                ),
              ),
              Expanded(
                flex: 2,
                child: Container(
                  width: double.infinity,
                  decoration: const BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.only(
                      bottomLeft: Radius.circular(20),
                      bottomRight: Radius.circular(20),
                    ),
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        widget.label,
                        style: Theme.of(context).textTheme.headlineSmall
                            ?.copyWith(fontSize: 18, color: Colors.black87),
                      ),
                      const SizedBox(height: 16),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 24,
                          vertical: 12,
                        ),
                        decoration: BoxDecoration(
                          color: _isHovering
                              ? const Color(0xFFD4AF37)
                              : Colors.black87,
                          borderRadius: BorderRadius.circular(30),
                        ),
                        child: Text(
                          widget.buttonText,
                          style: Theme.of(context).textTheme.labelLarge
                              ?.copyWith(
                                color: Colors.white,
                                letterSpacing: 1.5,
                              ),
                          textAlign: TextAlign.center,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
