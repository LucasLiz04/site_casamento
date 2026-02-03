import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

class GiftsSection extends StatelessWidget {
  const GiftsSection({super.key});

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
      color: const Color(0xFFFAF9F6), // Off-white/Cream
      width: double.infinity,
      child: Column(
        children: [
          Text(
            "Lista de Presentes",
            style: Theme.of(context).textTheme.displayMedium,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 40),
          Text(
            "Sua presença é o nosso maior presente. Mas se desejar nos presentear, aqui estão algumas sugestões.",
            style: Theme.of(context).textTheme.bodyLarge,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 60),
          Wrap(
            spacing: 40,
            runSpacing: 40,
            alignment: WrapAlignment.center,
            children: [
              _GiftCard(
                imagePath: 'assets/images/havan_logo.jpeg',
                onTap: () => _launchUrl(
                  'https://lista.havan.com.br/Convidado/ItensListaPresente/892782',
                ),
                label: 'Havan',
              ),
              _GiftCard(
                imagePath: 'assets/images/magalu-marketplace-1.png',
                onTap: () => _launchUrl(
                  'https://www.querodecasamento.com.br/lista-de-casamento/rafaela-coutinho-lucas-liz',
                ),
                label: 'Magalu',
              ),
            ],
          ),
          const SizedBox(height: 60),
          // Pix Placeholder
          Container(
            width: 600,
            padding: const EdgeInsets.all(40),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
              boxShadow: [
                BoxShadow(
                  color: const Color(0xFFD4AF37).withValues(alpha: 0.1),
                  blurRadius: 20,
                  offset: const Offset(0, 10),
                ),
              ],
              border: Border.all(
                color: const Color(0xFFD4AF37).withValues(alpha: 0.3),
              ),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                MouseRegion(
                  cursor: SystemMouseCursors.click,
                  child: GestureDetector(
                    onTap: () => _launchUrl(
                      'https://nubank.com.br/cobrar/1bxpa6/695d01a5-f30c-4973-bb75-31cca2aa4c5d',
                    ),
                    child: Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(
                          color: const Color(0xFFD4AF37).withValues(alpha: 0.2),
                        ),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withValues(alpha: 0.05),
                            blurRadius: 10,
                            offset: const Offset(0, 4),
                          ),
                        ],
                      ),
                      child: Image.asset(
                        'assets/images/qr_code_pix.png',
                        width: 200,
                        height: 200,
                        fit: BoxFit.contain,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 24),
                Text(
                  "Presentear com PIX",
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    color: const Color(0xFFD4AF37),
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 16),
                Text(
                  "Sua presença já é um presente! Mas se preferir, você pode nos enviar um mimo via PIX.\nClique no QR Code para abrir o link de pagamento.",
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: Colors.black54,
                    fontSize: 16,
                  ),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 24),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _GiftCard extends StatefulWidget {
  final String imagePath;
  final VoidCallback onTap;
  final String label;

  const _GiftCard({
    required this.imagePath,
    required this.onTap,
    required this.label,
  });

  @override
  State<_GiftCard> createState() => _GiftCardState();
}

class _GiftCardState extends State<_GiftCard> {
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
              color: _isHovering ? const Color(0xFFD4AF37) : Colors.transparent,
              width: 1.5,
            ),
          ),
          child: Column(
            children: [
              Expanded(
                flex: 3,
                child: Padding(
                  padding: const EdgeInsets.all(32.0),
                  child: SizedBox(
                    width: 180,
                    height: 120,
                    child: Image.asset(widget.imagePath, fit: BoxFit.contain),
                  ),
                ),
              ),
              Expanded(
                flex: 2,
                child: Container(
                  width: double.infinity,
                  decoration: const BoxDecoration(
                    color: Colors.white, // Changed to white as requested
                    borderRadius: BorderRadius.only(
                      bottomLeft: Radius.circular(20),
                      bottomRight: Radius.circular(20),
                    ),
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        "Lista na ${widget.label}",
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
                          "VER LISTA",
                          style: Theme.of(context).textTheme.labelLarge
                              ?.copyWith(
                                color: Colors.white,
                                letterSpacing: 1.5,
                              ),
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
